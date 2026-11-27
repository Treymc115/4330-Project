
require('dotenv').config();

const fs = require('fs');
const path = require('path');

// Pricing configuration
const CACHE_DURATION = 24 * 60 * 60 * 1000;

const CACHE_FILE = path.join(
    __dirname,
    'pricingCache.json'
);

const cache = new Map();

// Load saved API results
function loadCache() {

    try {

        if (!fs.existsSync(CACHE_FILE)) {
            return;
        }

        const saved = JSON.parse(
            fs.readFileSync(CACHE_FILE, 'utf8')
        );

        for (const [key, entry] of Object.entries(saved)) {

            if (
                Date.now() - entry.timestamp < CACHE_DURATION
                && Array.isArray(entry.items)
            ) {
                cache.set(key, entry);
            }
        }

        console.log('Cached market searches:', cache.size);

    } catch (error) {

        console.warn(
            'Unable to load pricing cache:',
            error.message
        );
    }
}

// Save API results to disk
function saveCache() {

    try {

        for (const [key, entry] of cache) {

            if (
                Date.now() - entry.timestamp >= CACHE_DURATION
            ) {
                cache.delete(key);
            }
        }

        fs.writeFileSync(
            CACHE_FILE,
            JSON.stringify(Object.fromEntries(cache), null, 2)
        );

    } catch (error) {

        console.warn(
            'Unable to save pricing cache:',
            error.message
        );
    }
}

loadCache();

// Normalize product information
function normalize(text = '') {

    return String(text ?? '')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

// Check whether product information is usable
function isKnown(value) {

    const text = normalize(value);

    return text &&
        ![
            'unknown',
            'none',
            'n a',
            'not available',
            'unspecified'
        ].includes(text);
}

// Match complete words or phrases
function containsPhrase(text, phrase) {

    if (!phrase) {
        return false;
    }

    return ` ${text} `.includes(` ${phrase} `);
}

// Calculate a percentile from sorted prices
function percentile(prices, p) {

    const index = (prices.length - 1) * p;

    const lower = Math.floor(index);
    const upper = Math.ceil(index);

    return prices[lower] +
        (prices[upper] - prices[lower]) *
        (index - lower);
}

// Determine product condition
function normalizeCondition(value) {

    const condition = normalize(value);

    if (/\b(not working|broken|for parts|damaged)\b/.test(condition)) {
        return 'damaged';
    }

    if (/\b(open box|like new|unused)\b/.test(condition)) {
        return 'open-box';
    }

    if (/\b(refurbished|renewed|reconditioned)\b/.test(condition)) {
        return 'refurbished';
    }

    if (/\b(brand new|factory sealed|sealed|new)\b/.test(condition)) {
        return 'new';
    }

    if (/\b(used|pre owned|second hand|good|fair|excellent)\b/.test(condition)) {
        return 'used';
    }

    return 'unknown';
}

// Determine listing condition
function getListingCondition(item) {

    // Prefer structured condition when available
    const structured = normalizeCondition(
        item.condition || item.condition_name
    );

    if (structured !== 'unknown') {
        return structured;
    }

    // Only use explicit condition wording from titles
    const title = normalize(item.title);

    if (/\b(for parts|not working|broken|damaged)\b/.test(title)) {
        return 'damaged';
    }

    if (/\b(open box|like new|unused)\b/.test(title)) {
        return 'open-box';
    }

    if (/\b(refurbished|renewed|reconditioned)\b/.test(title)) {
        return 'refurbished';
    }

    if (/\b(brand new|factory sealed|new in box)\b/.test(title)) {
        return 'new';
    }

    if (/\b(used|pre owned|second hand|great condition|good condition|excellent condition|tested working)\b/.test(title)) {
        return 'used';
    }

    return 'unknown';
}

// Detect accessories advertised for a product
function isAccessory(title, brand, model, name) {

    const accessoryWords = [
        'boom arm',
        'mount adapter',
        'replacement stand',
        'replacement cable',
        'protective case',
        'screen protector',
        'dust cover',
        'carrying case',
        'wall mount',
        'replacement battery',
        'charging cable',
        'pop filter',
        'shock mount',
        'replacement parts'
    ];

    const productText = normalize(
        `${brand} ${model} ${name}`
    );

    const hasAccessory = accessoryWords.some(word =>
        containsPhrase(title, word) &&
        !containsPhrase(productText, word)
    );

    if (!hasAccessory) {
        return false;
    }

    const targets = [
        `${brand} ${model}`.trim(),
        model,
        name
    ].filter(Boolean);

    const advertisedForProduct = targets.some(target =>
        [
            `for ${target}`,
            `compatible with ${target}`,
            `fits ${target}`,
            `designed for ${target}`
        ].some(phrase =>
            containsPhrase(title, phrase)
        )
    );

    const accessoryOnly = accessoryWords.some(word =>
        !containsPhrase(productText, word) &&
        (
            title.startsWith(`${word} `) ||
            title.endsWith(`${word} only`)
        )
    );

    return advertisedForProduct || accessoryOnly;
}

// Remove duplicate marketplace listings
function removeDuplicates(items) {

    const seen = new Set();

    return items.filter(item => {

        let key;

        if (item.url) {

            // Remove tracking information
            key = String(item.url).split('?')[0];

        } else if (item.id) {

            key = String(item.id);

        } else {

            // No reliable identifier: keep the sale
            return true;
        }

        if (seen.has(key)) {
            return false;
        }

        seen.add(key);

        return true;
    });
}

// Filter listings by product identity
function filterListings(items, product) {

    const brand = isKnown(product.brand)
        ? normalize(product.brand)
        : '';

    const model = isKnown(product.model)
        ? normalize(product.model)
        : '';

    const name = normalize(product.name);

    const targetCondition = normalizeCondition(
        product.condition
    );

    const unwanted = [
        'box only',
        'empty box',
        'manual only',
        'packaging only',
        'no item included',
        'picture only',
        'digital download',
        'replica',
        'counterfeit',
        'read description for parts'
    ];

    const bundleWords = [
        'bundle',
        'lot of',
        'job lot',
        'bulk lot',
        'set of 2',
        'set of 3',
        'pack of 2',
        'pack of 3',
        '2 pack',
        '3 pack'
    ];

    return items.filter(item => {

        const title = normalize(item.title);
        const price = Number(item.price);

        if (
            !title ||
            !Number.isFinite(price) ||
            price <= 0
        ) {
            return false;
        }

        // Exclude packaging and unrelated listings
        if (unwanted.some(word =>
            containsPhrase(title, word) &&
            !containsPhrase(name, word)
        )) {
            return false;
        }

        // Exclude bundles unless identifying a bundle
        if (bundleWords.some(word =>
            containsPhrase(title, word) &&
            !containsPhrase(name, word)
        )) {
            return false;
        }

        // Exclude damaged items unless the target is damaged
        const condition = getListingCondition(item);

        if (
            condition === 'damaged' &&
            targetCondition !== 'damaged'
        ) {
            return false;
        }

        // Require matching brand
        if (
            brand &&
            !containsPhrase(title, brand)
        ) {
            return false;
        }

        // Require matching model
        if (
            model &&
            !containsPhrase(title, model)
        ) {
            return false;
        }

        // If no model is known, require the product name
        if (
            !model &&
            !containsPhrase(title, name)
        ) {
            return false;
        }

        // Exclude obvious accessories
        if (isAccessory(title, brand, model, name)) {
            return false;
        }

        return true;
    });
}

// Select comparable conditions
function filterByCondition(items, product) {

    const target = normalizeCondition(
        product.condition
    );

    if (target === 'unknown') {

        return {
            items,
            conditionMatched: false,
            conditionMode: 'mixed'
        };
    }

    const matching = items.filter(item =>
        getListingCondition(item) === target
    );

    // Prefer explicitly matching conditions
    if (matching.length >= 20) {

        return {
            items: matching,
            conditionMatched: true,
            conditionMode: 'matched'
        };
    }

    // Allow unknown conditions when necessary,
    // but exclude explicitly different conditions
    const compatible = items.filter(item => {

        const condition = getListingCondition(item);

        return condition === target ||
            condition === 'unknown';
    });

    return {
        items: compatible,
        conditionMatched: false,
        conditionMode: 'partially-matched'
    };
}

// Remove unusually high and low prices using IQR
function removeOutliers(items) {

    if (items.length < 5) {
        return items;
    }

    const prices = items
        .map(item => Number(item.price))
        .sort((a, b) => a - b);

    const q1 = percentile(prices, 0.25);
    const q3 = percentile(prices, 0.75);

    const iqr = q3 - q1;

    if (iqr === 0) {
        return items;
    }

    const lower = q1 - 1.0 * iqr;
    const upper = q3 + 1.0 * iqr;

    return items.filter(item =>
        Number(item.price) >= lower &&
        Number(item.price) <= upper
    );
}

// Build a focused marketplace search query
function buildQuery(product) {

    const brand = isKnown(product.brand)
        ? String(product.brand).trim()
        : '';

    const model = isKnown(product.model)
        ? String(product.model).trim()
        : '';

    if (model) {

        if (
            brand &&
            !containsPhrase(
                normalize(model),
                normalize(brand)
            )
        ) {
            return `${brand} ${model}`;
        }

        return model;
    }

    return String(product.name || '').trim();
}

// Retrieve sales, using cached API data when available
async function getSoldListings(query) {

    const cacheKey = normalize(query);

    const cached = cache.get(cacheKey);

    if (
        cached &&
        Date.now() - cached.timestamp < CACHE_DURATION
    ) {

        console.log('Using cached market sales:', query);

        return cached;
    }

    if (!process.env.COMPSAPI_KEY) {
        throw new Error('Missing CompsAPI key');
    }

    console.log('Searching market prices:', query);

    const url = new URL(
        'https://api.compsapi.com/v1/sold'
    );

    url.search = new URLSearchParams({
        q: query,
        days: '90',
        limit: '100',
        exclude: 'junk,ai_junk'
    });

    const response = await fetch(url, {

        headers: {
            'X-API-Key': process.env.COMPSAPI_KEY
        },

        signal: AbortSignal.timeout(30000)
    });

    if (response.status === 429) {
        throw new Error(
            'CompsAPI usage or rate limit reached'
        );
    }

    const data = await response.json();

    if (!response.ok || data.ok === false) {

        throw new Error(
            data.message ||
            'Market pricing request failed'
        );
    }

    const entry = {
        timestamp: Date.now(),

        items: Array.isArray(data.items)
            ? data.items
            : []
    };

    cache.set(cacheKey, entry);

    saveCache();

    return entry;
}

// Estimate pricing confidence
function getConfidence(count, low, high, median, conditionMatched) {

    const spread = median > 0
        ? (high - low) / median
        : Infinity;

    if (
        count >= 30 &&
        spread <= 0.5 &&
        conditionMatched
    ) {
        return 'high';
    }

    if (
        count >= 10 &&
        spread <= 1
    ) {
        return 'medium';
    }

    return 'low';
}

// Main automatic pricing function
async function estimatePrice(product) {

    if (!product || !isKnown(product.name)) {
        throw new Error('No identifiable product');
    }

    const query = buildQuery(product);

    if (!isKnown(query)) {
        throw new Error('Unable to build product search');
    }

    const cachedData = await getSoldListings(query);

    const originalItems = cachedData.items;

    console.log('Listings received:', originalItems.length);

    // Step 1: Remove duplicates
    const uniqueItems = removeDuplicates(originalItems);

    console.log('Unique listings:', uniqueItems.length);

    // Step 2: Match brand, model and product type
    const matchingItems = filterListings(
        uniqueItems,
        product
    );

    console.log('Product matches:', matchingItems.length);

    // Step 3: Filter by condition
    const conditionResult = filterByCondition(
        matchingItems,
        product
    );

    console.log(
        'Condition matches:',
        conditionResult.items.length
    );

    // Step 4: Remove statistical outliers
    const filteredItems = removeOutliers(
        conditionResult.items
    );

    console.log(
        'Listings after outlier removal:',
        filteredItems.length
    );

    // Require enough comparable sales
    if (filteredItems.length < 3) {

        return {
            found: false,
            query,
            message: 'Not enough comparable sales',
            count: filteredItems.length
        };
    }

    const prices = filteredItems
        .map(item => Number(item.price))
        .sort((a, b) => a - b);

    // Calculate market statistics
    const low = percentile(prices, 0.25);
    const high = percentile(prices, 0.75);
    const median = percentile(prices, 0.50);

    const average = prices.reduce(
        (sum, price) => sum + price,
        0
    ) / prices.length;

    const confidence = getConfidence(
        filteredItems.length,
        low,
        high,
        median,
        conditionResult.conditionMatched
    );

    const result = {

        found: true,
        query,

        low: Number(low.toFixed(2)),
        high: Number(high.toFixed(2)),
        median: Number(median.toFixed(2)),
        average: Number(average.toFixed(2)),

        count: filteredItems.length,
        originalCount: originalItems.length,

        confidence,

        conditionMatched:
            conditionResult.conditionMatched,

        conditionMode:
            conditionResult.conditionMode,

        source: 'CompsAPI',
        currency: 'USD',

        updatedAt: new Date(
            cachedData.timestamp
        ).toISOString(),

        listings: filteredItems
            .map(item => ({
                title: item.title,
                price: Number(item.price),
                condition: getListingCondition(item),
                soldDate: item.last_sold,
                url: item.url
            }))
            .sort((a, b) =>
                (Date.parse(b.soldDate) || 0) -
                (Date.parse(a.soldDate) || 0)
            )
    };

    console.log('Pricing result:', {
        low: result.low,
        high: result.high,
        median: result.median,
        count: result.count,
        confidence: result.confidence,
        conditionMode: result.conditionMode
    });

    return result;
}

module.exports = { estimatePrice };
