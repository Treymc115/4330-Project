
const DB_NAME = 'trove-photo-storage';
const STORE_NAME = 'photos';

function openDatabase() {
    return new Promise((resolve, reject) => {

        const request = indexedDB.open(DB_NAME, 1);

        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

// Save all photos belonging to an item
export async function savePhotos(itemId, photos = []) {

    const blobs = await Promise.all(
        photos.map(async uri => {
            const response = await fetch(uri);

            if (!response.ok) {
                throw new Error('Unable to read product photo');
            }

            return await response.blob();
        })
    );

    const db = await openDatabase();

    try {
        await new Promise((resolve, reject) => {

            const transaction = db.transaction(
                STORE_NAME,
                'readwrite'
            );

            transaction.objectStore(STORE_NAME).put(
                blobs,
                String(itemId)
            );

            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error);
        });

    } finally {
        db.close();
    }
}

// Retrieve saved product photos
export async function loadPhotos(itemId) {

    const db = await openDatabase();

    try {
        const blobs = await new Promise((resolve, reject) => {

            const transaction = db.transaction(
                STORE_NAME,
                'readonly'
            );

            const request = transaction
                .objectStore(STORE_NAME)
                .get(String(itemId));

            request.onsuccess = () => {
                resolve(request.result || []);
            };

            request.onerror = () => reject(request.error);
        });

        return blobs.map(blob => URL.createObjectURL(blob));

    } finally {
        db.close();
    }
}

// Delete photos when removing an item
export async function deletePhotos(itemId) {

    const db = await openDatabase();

    try {
        await new Promise((resolve, reject) => {

            const transaction = db.transaction(
                STORE_NAME,
                'readwrite'
            );

            transaction.objectStore(STORE_NAME).delete(
                String(itemId)
            );

            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error);
        });

    } finally {
        db.close();
    }
}
