
import { request } from './request';

// Retrieve permanently saved collection
export const getCollection = () =>
    request('/collection');

// Send collection data to backend
const write = (path, method, items) =>

    request(path, {

        method,

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify({
            items
        })
    });

// Initialize collection during migration
export const initializeCollection = items =>

    write(
        '/collection/init',
        'POST',
        items
    );

// Save collection changes
export const storeCollection = items =>

    write(
        '/collection',
        'PUT',
        items
    );

// Permanently store product photos
export async function storeProductPhotos(photos) {

    const saved = [];

    for (const uri of photos) {

        if (
            typeof uri !== 'string' ||
            !uri
        ) {
            continue;
        }

        // Photo already exists on backend
        if (
            /^\/api\/collection\/photos\/[a-f0-9]{64}\.(jpg|png|webp)$/.test(uri)
        ) {

            saved.push(uri);

            continue;
        }

        // Retrieve photo contents
        const response = await fetch(uri);

        if (!response.ok) {

            throw new Error(
                'Unable to read photo'
            );
        }

        const blob = await response.blob();

        const form = new FormData();

        form.append(
            'photo',
            blob,
            'product-photo'
        );

        // Upload photo permanently
        const result = await request(
            '/collection/photo',

            {
                method: 'POST',
                body: form
            }
        );

        if (!result.url) {

            throw new Error(
                'Photo upload failed'
            );
        }

        saved.push(result.url);
    }

    return saved;
}
