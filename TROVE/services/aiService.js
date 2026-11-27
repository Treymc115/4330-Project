
import { Platform } from 'react-native';

import {
    MAX_PHOTOS,
    MAX_PHOTO_SIZE
} from './config';

import { request } from './request';

// Identify a product using one or more photos
export async function identifyItem(photos) {

    if (!photos || !photos.length) {
        throw new Error('No photos provided');
    }

    if (photos.length > MAX_PHOTOS) {
        throw new Error('Too many photos selected');
    }

    const formData = new FormData();

    for (let i = 0; i < photos.length; i++) {

        const photo = typeof photos[i] === 'string'
            ? { uri: photos[i] }
            : photos[i];

        // Web browser upload
        if (Platform.OS === 'web') {

            const response = await fetch(photo.uri);

            if (!response.ok) {
                throw new Error('Unable to read photo');
            }

            const blob = await response.blob();

            if (blob.size > MAX_PHOTO_SIZE) {
                throw new Error(
                    `Photo ${i + 1} exceeds 3 MB`
                );
            }

            formData.append(
                'images',
                blob,
                photo.fileName || `item-${i + 1}`
            );

        } else {

            // Native iOS and Android upload
            if (photo.fileSize > MAX_PHOTO_SIZE) {
                throw new Error(
                    `Photo ${i + 1} exceeds 3 MB`
                );
            }

            if (!photo.type) {
                throw new Error('Photo format is missing');
            }

            formData.append('images', {
                uri: photo.uri,
                name: photo.fileName || `item-${i + 1}`,
                type: photo.type
            });
        }
    }

    return await request('/identify', {
        method: 'POST',
        body: formData
    });
}

// Ask TROVE AI
export async function askAI(
    message,
    item,
    history = [],
    collection = []
) {

    return await request('/assistant', {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify({
            message,
            item,
            history,
            collection
        })
    });
}

// Retrieve automatic market pricing
export async function getMarketPrice(product) {
    return await request('/pricing', {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify({
            name: product.name,
            brand: product.brand,
            model: product.model,
            condition: product.condition,
            category: product.category
        })
    });
}