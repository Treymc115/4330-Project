require('dotenv').config();

const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
        timeout: 15000
    }
});

function normalizeCategory(rawCategory = '') {
    const category = rawCategory.toLowerCase();

    if (
        category.includes('electronic') ||
        category.includes('microphone') ||
        category.includes('audio') ||
        category.includes('speaker') ||
        category.includes('headphone') ||
        category.includes('computer') ||
        category.includes('phone') ||
        category.includes('camera') ||
        category.includes('monitor') ||
        category.includes('keyboard') ||
        category.includes('mouse')
    ) {
        return 'Electronics';
    }

    if (
        category.includes('game') ||
        category.includes('gaming') ||
        category.includes('console') ||
        category.includes('controller')
    ) {
        return 'Games';
    }

    if (
        category.includes('collectible') ||
        category.includes('toy') ||
        category.includes('card') ||
        category.includes('figure') ||
        category.includes('memorabilia')
    ) {
        return 'Collectibles';
    }

    if (
        category.includes('tool') ||
        category.includes('hardware') ||
        category.includes('equipment')
    ) {
        return 'Tools';
    }

    return 'Other';
}

async function identifyProduct(images) {
    if (!images || !images.length) {
        throw new Error('No images provided');
    }

    console.log(`Sending ${images.length} images to Gemini...`);

    const prompt = `
You are a product identification expert for TROVE, a secondhand product identification app.

Analyze all uploaded images together.

The images should show the same product from different
angles. Combine the visual evidence from every image
to identify one product as accurately as possible.

Prioritize readable logos, labels, and model numbers.

If the photos appear to show different products,
set confidence to low and request clarification.

Do not assume functionality or condition from appearance alone.

Look for logos, labels, model numbers, design, shape, colors, and identifying features.

Do not guess an exact model if there is not enough evidence. Use "Unknown" when uncertain.

Return ONLY valid JSON in this exact structure:

{
  "name": "Full product name",
  "brand": "Product brand",
  "model": "Exact model number or model name",
  "category": "One broad category only: Electronics, Games, Collectibles, Tools, or Other",
  "subcategory": "More specific category such as Microphones, Controllers, Trading Cards, etc.",
  "description": "Short product description",
  "condition": "New, Like New, Used, or For Parts",
  "confidence": "high, medium, or low",
  "needsMorePhotos": false,
  "requestedPhotos": []
}

Important rules:
- category must be exactly one of:
  Electronics, Games, Collectibles, Tools, Other
- condition must be exactly one of:
  New, Like New, Used, For Parts
- only evaluate condition from visible evidence
- do not assume the item works
- if the item cannot be confidently identified, set needsMorePhotos to true and list helpful photo requests
`;

    
const contents = [
    {
        text: prompt
    },
    ...images.map(image => ({
        inlineData: {
            mimeType: image.mimetype,
            data: image.buffer.toString('base64')
        }
    }))
];

const models = [...new Set([
    process.env.GEMINI_MODEL,
    process.env.GEMINI_FALLBACK_MODEL
].filter(Boolean))];

let response;
let lastError;

for (const model of models) {
    try {
        console.log('Trying model:', model);

        const startTime = Date.now();

        response = await ai.models.generateContent({
            model: model,
            contents: contents,
            config: {
                responseMimeType: 'application/json'
            }
        });

        console.log(
            'Successful model:', model
        );

        console.log(
            'Recognition time:',
            (Date.now() - startTime) / 1000,
            'seconds'
        );

        break;

    } catch (error) {
        lastError = error;

        console.warn(
            'Model failed:',
            model,
            error.message
        );
    }
}

if (!response) {
    throw new Error(
        'AI recognition is temporarily unavailable. Please try again.'
    );
}


    const result = JSON.parse(response.text);

    result.category = normalizeCategory(result.category || result.subcategory || '');
    result.demo = false;

    console.log('Gemini result:', result);

    return result;
}

module.exports = { identifyProduct };