import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StatusBar, ActivityIndicator } from 'react-native';
import { Alert } from './alert.js';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { C } from './styles/colors';
import { s } from './styles/globalStyles';
import { seed, blank } from './data/items';
import { avg, buildPriceHistory } from './utils/pricing';

import BottomNav from './components/BottomNav';
import HomeScreen from './screens/HomeScreen';
import ScanScreen from './screens/ScanScreen';
import IdentifyScreen from './screens/IdentifyScreen';
import ResultsScreen from './screens/ResultsScreen';
import CollectionScreen from './screens/CollectionScreen';
import ItemDetailsScreen from './screens/ItemDetailsScreen';
import EditItemScreen from './screens/EditItemScreen';
import ResellScreen from './screens/ResellScreen';
import AssistantScreen from './screens/AssistantScreen';
import ProfileScreen from './screens/ProfileScreen';

import {
    identifyItem,
    askAI,
    getMarketPrice
} from './services/aiService';

import { loadPhotos } from './services/photoStorage';

import {
    getCollection,
    initializeCollection,
    storeCollection,
    storeProductPhotos
} from './services/collectionStorage';

import Btn from './components/Btn';

export default function App() {

    // Application state
    const [page, setPage] = useState('Home');
    const [items, setItems] = useState(seed);
    const [loaded, setLoaded] = useState(false);
    const [selected, setSelected] = useState('1');
    const [draft, setDraft] = useState(blank());
    const [editingId, setEditingId] = useState(null);

    // Multiple photo recognition
    const [photos, setPhotos] = useState([]);
    const photo = photos[0] || null;
    const [identifying, setIdentifying] = useState(false);

    // Collection state
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [refreshingId, setRefreshingId] = useState(null);
    const refreshLock = useRef(false);

    // AI assistant state
    const [chat, setChat] = useState([]);
    const [message, setMessage] = useState('');
    const [asking, setAsking] = useState(false);
    const [assistantItem, setAssistantItem] = useState(null);
    const [assistantBack, setAssistantBack] = useState('Home');


    const saveQueue = useRef(Promise.resolve());

    const lastSaved = useRef(null);

    const [storageError, setStorageError] = useState('');

    const [storageStatus, setStorageStatus] = useState('');

    const [retrySave, setRetrySave] = useState(0);

    const [retryLoad, setRetryLoad] = useState(0);

    // Load collection from permanent backend storage
    useEffect(() => {

        let active = true;

        (async () => {

            try {

                setStorageError('');

                let result = await getCollection();

                // Migrate browser data during first startup
                if (!result.initialized) {

                    const raw = await AsyncStorage.getItem(
                        'trove-items'
                    );

                    const oldItems = raw
                        ? JSON.parse(raw)
                        : seed;

                    if (!Array.isArray(oldItems)) {

                        throw new Error(
                            'Invalid local collection'
                        );
                    }

                    const migrated = [];

                    for (const old of oldItems) {

                        const originalPhotos = old.hasStoredPhotos

                            ? await loadPhotos(old.id)

                            : old.photos?.length

                                ? old.photos

                                : old.photo

                                    ? [old.photo]

                                    : [];

                        if (
                            old.hasStoredPhotos &&
                            !originalPhotos.length
                        ) {

                            throw new Error(
                                'Saved photos unavailable for ' +
                                old.name +
                                '. Open the original browser to migrate.'
                            );
                        }

                        const saved =
                            await storeProductPhotos(
                                originalPhotos
                            );

                        migrated.push({

                            ...old,

                            photo: saved[0] || null,

                            photos: saved,

                            hasStoredPhotos: false
                        });
                    }

                    result = await initializeCollection(
                        migrated
                    );

                    console.log(
                        'Collection migrated to backend storage'
                    );
                }

                if (!Array.isArray(result.items)) {

                    throw new Error(
                        'Invalid backend collection'
                    );
                }

                if (active) {

                    lastSaved.current = result.items;

                    setItems(result.items);

                    setLoaded(true);
                }

            } catch (error) {

                console.error(
                    'Collection initialization failed:',
                    error
                );

                if (active) {

                    setStorageError(
                        error.message ||
                        'Unable to connect to storage'
                    );
                }
            }

        })();

        return () => {
            active = false;
        };

    }, [retryLoad]);

    // Automatically save all collection changes
    useEffect(() => {

        if (
            !loaded ||
            items === lastSaved.current
        ) {
            return;
        }

        setStorageStatus(
            'Saving collection...'
        );

        saveQueue.current = saveQueue.current

            .catch(() => {})

            .then(async () => {

                await storeCollection(items);

                lastSaved.current = items;

                setStorageStatus('');

                console.log(
                    'Collection saved permanently'
                );

            })

            .catch(error => {

                console.error(
                    'Collection save failed:',
                    error
                );

                setStorageStatus(
                    'Collection not saved. Retry before closing.'
                );
            });

    }, [items, loaded, retrySave]);


    const item = items.find(i => i.id === selected) || items[0];

    const total = items.reduce((a, i) => a + avg(i), 0);

    // Navigation
    const go = p => setPage(p);
    const openAssistant = (product = null) => {
        if (asking || page === 'Ask AI') {
            return;
        }

        setAssistantItem(product);
        setAssistantBack(page);
        setChat([]);
        setMessage('');
        go('Ask AI');
    };

    // Start a new scan
    const startScan = () => {

        if (identifying) {
            return;
        }

        setDraft(blank());
        setPhotos([]);
        go('Scan');
    };

    // Take or select a photo
    const choosePhoto = async (camera = false) => {

        if (identifying) {
            return;
        }

        if (photos.length >= 5) {
            Alert.alert(
                'Photo limit',
                'You can upload up to 5 photos.'
            );
            return;
        }

        try {
            const result = await (
                camera ? launchCamera : launchImageLibrary
            )({
                mediaType: 'photo',
                quality: 0.65,
                saveToPhotos: false,
                selectionLimit: 1
            });

            if (result.didCancel) {
                return;
            }

            if (result.errorCode) {
                Alert.alert(
                    'Photo error',
                    result.errorMessage || result.errorCode
                );
                return;
            }

            if (result.assets?.[0]?.uri) {
                setPhotos(previous => [
                    ...previous,
                    result.assets[0].uri
                ].slice(0, 5));
            }

        } catch (e) {
            Alert.alert(
                'Photo error',
                String(e.message || e)
            );
        }
    };

    // Remove an individual photo
    const removePhoto = index => {

        if (identifying) {
            return;
        }

        setPhotos(previous =>
            previous.filter((_, i) => i !== index)
        );
    };

    // Identify product using Gemini and retrieve market pricing
    const handleIdentify = async () => {
        if (!photos.length) {
            Alert.alert('No photos', 'Please select at least one photo.');
            return;
        }

        if (identifying) return;

        setIdentifying(true);

        try {
            const result = await identifyItem(photos);
            console.log('AI identification result:', result);

            let pricing = null;

            if (
                result.name &&
                result.name.trim().toLowerCase() !== 'unknown' &&
                result.confidence !== 'low' &&
                !result.needsMorePhotos
            ) {
                try {
                    console.log('Retrieving market prices...');
                    pricing = await getMarketPrice(result);
                    console.log('Market pricing result:', pricing);
                } catch (error) {
                    console.warn('Market pricing unavailable:', error.message);
                }
            }

            const hasPricing = pricing?.found === true &&
                pricing.low != null && pricing.high != null &&
                Number.isFinite(Number(pricing.low)) &&
                Number.isFinite(Number(pricing.high)) &&
                Number(pricing.low) >= 0 &&
                Number(pricing.high) > 0 &&
                Number(pricing.high) >= Number(pricing.low);

            setDraft(previous => ({
                ...previous,
                name: result.name || 'Unknown',
                brand: result.brand || 'Unknown',
                model: result.model || 'Unknown',
                type: result.category || 'Other',
                subcategory: result.subcategory || '',
                condition: result.condition || 'Unknown',
                description: result.description || '',
                confidence: result.confidence || '',
                needsMorePhotos: result.needsMorePhotos === true,
                requestedPhotos: Array.isArray(result.requestedPhotos)
                    ? result.requestedPhotos
                    : [],

                // Automatic market pricing
                low: hasPricing ? String(pricing.low) : '',
                high: hasPricing ? String(pricing.high) : '',
                marketMedian: hasPricing ? pricing.median : null,
                marketAverage: hasPricing ? pricing.average : null,
                marketCount: hasPricing ? pricing.count : 0,
                marketSource: hasPricing ? pricing.source : '',
                pricingConfidence: hasPricing ? pricing.confidence : '',
                marketUpdatedAt: hasPricing ? pricing.updatedAt : null,
                marketListings: hasPricing && Array.isArray(pricing.listings)
                    ? pricing.listings
                    : []
            }));

            go('Identify');

        } catch (error) {
            console.error('Identification failed:', error);
            Alert.alert('Identification failed', error.message);
        } finally {
            setIdentifying(false);
        }
    };

    // Save item to collection
    const save = async () => {

        if (
            !draft.name.trim() ||
            !Number.isFinite(Number(draft.low)) ||
            !Number.isFinite(Number(draft.high)) ||
            draft.low === '' ||
            Number(draft.low) < 0 ||
            Number(draft.high) <= 0 ||
            Number(draft.high) < Number(draft.low)
        ) {
            Alert.alert(
                'Check item details',
                'Enter an item name and a valid estimated price range.'
            );
            return;
        }

        const id = String(Date.now());
        const lo = Number(draft.low);
        const hi = Number(draft.high);

        try {
            const savedPhotos = await storeProductPhotos(photos);
            const d = {
                ...draft,

                low: lo,
                high: hi,

                paid: Number(draft.paid) || 0,
                fee: Number(draft.fee) || 0,
                shipping: Number(draft.shipping) || 0,

                id,
                photo: savedPhotos[0] || null,
                photos: savedPhotos,
                hasStoredPhotos: false,
                emoji: '📦',

                marketListings: Array.isArray(draft.marketListings)
                    ? draft.marketListings
                    : []
            };

            setItems(old => [d, ...old]);
            setSelected(id);

            go('Detail');
        } catch (error) {
            console.error('Save failed:', error);
            Alert.alert('Save failed', 'Unable to save the product photos. Please try again.');
        }
    };

    // Remove item from permanent collection
    const removeItem = async product => {

        setItems(old =>
            old.filter(i => i.id !== product.id)
        );

        go('Collection');
    };

    // Update collection item
    const update = (key, value) => {
        setItems(old =>
            old.map(i =>
                i.id === item?.id
                    ? { ...i, [key]: Number(value) || 0 }
                    : i
            )
        );
    };

    // Refresh saved market prices without rescanning or changing photos
    const refreshMarketPrice = async product => {
        if (!product?.id || refreshLock.current) return;

        refreshLock.current = true;
        setRefreshingId(product.id);

        try {
            const pricing = await getMarketPrice({
                name: product.name,
                brand: product.brand,
                model: product.model,
                condition: product.condition,
                category: product.type
            });

            const valid = pricing?.found === true &&
                pricing.low != null && pricing.high != null &&
                Number.isFinite(Number(pricing.low)) &&
                Number.isFinite(Number(pricing.high)) &&
                Number(pricing.low) >= 0 &&
                Number(pricing.high) > 0 &&
                Number(pricing.high) >= Number(pricing.low) &&
                pricing.median != null &&
                Number.isFinite(Number(pricing.median)) &&
                Number(pricing.median) > 0;

            if (!valid) {
                Alert.alert('Market prices unavailable',
                    pricing?.message || 'Not enough comparable sales. Your saved valuation was kept.');
                return;
            }

            const market = {
                low: Number(pricing.low),
                high: Number(pricing.high),
                manualValuation: false,
                marketMedian: Number(pricing.median),
                marketAverage: pricing.average ?? null,
                marketCount: pricing.count || 0,
                marketSource: pricing.source || '',
                pricingConfidence: pricing.confidence || '',
                marketUpdatedAt: pricing.updatedAt || null,
                marketListings: Array.isArray(pricing.listings) ? pricing.listings : [],
                marketConditionMatched: pricing.conditionMatched ?? null,
                marketConditionMode: pricing.conditionMode || ''
            };

            setItems(old => old.map(i =>
                i.id === product.id ? { ...i, ...market } : i
            ));
            setAssistantItem(old => old?.id === product.id
                ? { ...old, ...market } : old);

            const sameTimestamp = pricing.updatedAt &&
                pricing.updatedAt === product.marketUpdatedAt;

            Alert.alert('Market prices updated', sameTimestamp
                ? 'The latest cached sales were used. Your valuation has been recalculated.'
                : 'Your saved valuation and comparable sales have been updated.');
        } catch (error) {
            console.warn('Market refresh failed:', error);
            Alert.alert('Refresh failed',
                'Unable to retrieve market prices. Your previous valuation was kept.');
        } finally {
            refreshLock.current = false;
            setRefreshingId(null);
        }
    };

    // Edit a saved item without changing its ID or stored photos
    const openEdit = product => {
        if (!product?.id || refreshLock.current) return;
        setEditingId(product.id);
        go('Edit Item');
    };

    const saveEdit = (productId, fields) => {
        if (refreshLock.current) return;
        const original = items.find(i => i.id === productId);
        if (!original) {
            Alert.alert('Item unavailable', 'This item is no longer in your collection.');
            go('Collection');
            return;
        }
        const textKeys = ['name', 'brand', 'model', 'type', 'subcategory', 'condition', 'description'];
        const changes = Object.fromEntries(textKeys.map(key => [key, String(fields[key] ?? '').trim()]));
        const numericKeys = ['low', 'high', 'paid', 'fee', 'shipping'];
        for (const key of numericKeys) {
            const raw = String(fields[key] ?? '').trim();
            const value = Number(raw);
            if (!raw || !Number.isFinite(value) || value < 0) {
                Alert.alert('Check item details', 'Enter valid nonnegative amounts.');
                return;
            }
            changes[key] = value;
        }
        if (!changes.name || changes.high <= 0 || changes.high < changes.low || changes.fee > 100) {
            Alert.alert('Check item details', 'Enter a name, a valid price range and a fee from 0 to 100%.');
            return;
        }
        const comparableKeys = ['name', 'brand', 'model', 'type', 'subcategory', 'condition'];
        const identityChanged = comparableKeys.some(key =>
            String(original[key] ?? '').trim().toLowerCase() !== changes[key].toLowerCase()
        );
        const rangeChanged = Number(original.low) !== changes.low || Number(original.high) !== changes.high;
        if (identityChanged) {
            Object.assign(changes, {
                marketMedian: null, marketAverage: null, marketCount: 0,
                marketSource: '', pricingConfidence: '', marketUpdatedAt: null,
                marketListings: [], marketConditionMatched: null, marketConditionMode: '',
                conditionMode: '', marketHistory: [], history: [], confidence: '',
                needsMorePhotos: false, requestedPhotos: [], manualValuation: true
            });
        } else if (rangeChanged) {
            changes.manualValuation = true;
        }
        setItems(old => old.map(i => i.id === productId ? { ...i, ...changes } : i));
        setAssistantItem(old => old?.id === productId ? { ...old, ...changes } : old);
        setSelected(productId);
        setEditingId(null);
        go('Detail');
    };

    // Clear AI conversation
    const clearChat = () => {

        if (asking) {
            return;
        }

        setChat([]);
        setMessage('');
    };

    // Gemini AI assistant
    const send = async () => {

        if (!message.trim() || asking) {
            return;
        }

        const question = message.trim();

        setChat(old => [
            ...old,
            {
                who: 'you',
                text: question
            }
        ]);

        setMessage('');
        setAsking(true);

        try {

            // Send saved market data, never image data or full photo objects.
            const summarize = (i, includeListings = false) => {
                const listings = Array.isArray(i.marketListings) ? i.marketListings : [];
                return {
                    name: i.name, brand: i.brand, model: i.model,
                    type: i.type, category: i.type, subcategory: i.subcategory,
                    condition: i.condition,
                    description: includeListings ? i.description : undefined,
                    low: i.low, high: i.high, paid: i.paid,
                    fee: i.fee, shipping: i.shipping,
                    manualValuation: i.manualValuation === true,
                    marketMedian: i.marketMedian ?? null,
                    marketAverage: i.marketAverage ?? null,
                    marketCount: i.marketCount || 0,
                    marketSource: i.marketSource || null,
                    pricingConfidence: i.pricingConfidence || null,
                    marketUpdatedAt: i.marketUpdatedAt || null,
                    conditionMode: i.marketConditionMode || i.conditionMode || null,
                    marketHistory: buildPriceHistory(listings).slice(-14),
                    ...(includeListings ? {
                        marketListings: [...listings]
                            .sort((a, b) => (Date.parse(b.soldDate) || 0) - (Date.parse(a.soldDate) || 0))
                            .slice(0, 10)
                            .map(({ title, price, condition, soldDate, url }) => ({
                                title, price, condition, soldDate, url
                            }))
                    } : {})
                };
            };

            const currentProduct = assistantItem
                ? items.find(i => i.id === assistantItem.id) || assistantItem
                : null;
            const product = currentProduct ? summarize(currentProduct, true) : null;
            const collection = items.map(i => summarize(i));
            const result = await askAI(
                question,
                product,
                chat.slice(-10),
                collection
            );

            if (!result.reply) {
                throw new Error('No response received from TROVE AI');
            }

            setChat(old => [
                ...old,
                {
                    who: 'app',
                    text: result.reply
                }
            ]);

        } catch (error) {
            console.error('Assistant failed:', error);

            setChat(old => [
                ...old,
                {
                    who: 'app',
                    text: 'Unable to contact TROVE AI. Please try again.'
                }
            ]);

        } finally {
            setAsking(false);
        }
    };


    if (!loaded) {

        return (

            <View style={[
                s.app,
                {
                    justifyContent: 'center',
                    padding: 20
                }
            ]}>

                {storageError ? (

                    <>

                        <Text style={s.h3}>
                            Storage unavailable
                        </Text>

                        <Text style={s.small}>
                            {storageError}
                        </Text>

                        <Btn
                            title="Retry connection"
                            onPress={() =>
                                setRetryLoad(n => n + 1)
                            }
                        />

                    </>

                ) : (

                    <>

                        <ActivityIndicator
                            color={C.navy}
                            size="large"
                        />

                        <Text style={[
                            s.small,
                            {
                                textAlign: 'center'
                            }
                        ]}>
                            Connecting to TROVE storage...
                        </Text>

                    </>

                )}

            </View>

        );
    }


    // Application screens
    return (
        <View style={s.app}>

            <StatusBar
                barStyle="light-content"
                backgroundColor={C.navy}
            />

            {page === 'Home' && (
                <HomeScreen
                    search={search}
                    setSearch={setSearch}
                    total={total}
                    items={items}
                    startScan={startScan}
                    go={go}
                    setSelected={setSelected}
                />
            )}

            {page === 'Scan' && (
                <ScanScreen
                    photos={photos}
                    choosePhoto={choosePhoto}
                    removePhoto={removePhoto}
                    go={go}
                    handleIdentify={handleIdentify}
                    identifying={identifying}
                />
            )}

            {page === 'Identify' && (
                <IdentifyScreen
                    photo={photo}
                    draft={draft}
                    setDraft={setDraft}
                    go={go}
                />
            )}

            {page === 'Results' && (
                <ResultsScreen
                    draft={draft}
                    save={save}
                    go={go}
                />
            )}

            {page === 'Collection' && (
                <CollectionScreen
                    total={total}
                    items={items}
                    category={category}
                    setCategory={setCategory}
                    startScan={startScan}
                    go={go}
                    setSelected={setSelected}
                />
            )}

            {page === 'Detail' && (
                <ItemDetailsScreen
                    item={item}
                    go={go}
                    openAssistant={openAssistant}
                    removeItem={removeItem}
                    refreshMarketPrice={refreshMarketPrice}
                    refreshingId={refreshingId}
                    openEdit={openEdit}
                />
            )}

            {page === 'Edit Item' && (
                <EditItemScreen
                    key={editingId}
                    item={items.find(i => i.id === editingId)}
                    saveEdit={saveEdit}
                    go={go}
                />
            )}

            {page === 'Resell' && (
                <ResellScreen
                    item={item}
                    update={update}
                    go={go}
                />
            )}

            {page === 'Ask AI' && (
                <AssistantScreen
                    chat={chat}
                    message={message}
                    setMessage={setMessage}
                    send={send}
                    asking={asking}
                    clearChat={clearChat}
                    assistantItem={assistantItem}
                    back={assistantBack}
                    go={go}
                />
            )}

            {page === 'Profile' && (
                <ProfileScreen go={go} />
            )}

        
    {!!storageStatus && (

        <View style={{
            paddingHorizontal: 20,
            paddingVertical: 6
        }}>

            <Text style={s.small}>
                {storageStatus}
            </Text>

            {storageStatus.startsWith(
                'Collection not saved'
            ) && (

                <Btn
                    title="Retry save"
                    onPress={() =>
                        setRetrySave(n => n + 1)
                    }
                />

            )}

        </View>

    )}


            <BottomNav
                page={page}
                startScan={startScan}
                openAssistant={openAssistant}
                go={go}
            />

        </View>
    );
}
