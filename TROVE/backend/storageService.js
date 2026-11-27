
const fs = require('fs');
const path = require('path');

const STORAGE_DIR = path.join(__dirname, 'storage');

const COLLECTION_FILE = path.join(
    STORAGE_DIR,
    'collection.json'
);

const PHOTOS_DIR = path.join(
    STORAGE_DIR,
    'photos'
);

// Automatically create storage directories
fs.mkdirSync(PHOTOS_DIR, {
    recursive: true
});

// Load saved collection
function loadCollection() {

    if (!fs.existsSync(COLLECTION_FILE)) {
        return null;
    }

    const items = JSON.parse(
        fs.readFileSync(COLLECTION_FILE, 'utf8')
    );

    if (!Array.isArray(items)) {
        throw new Error('Invalid collection file');
    }

    return items;
}

// Permanently save collection
function saveCollection(items) {

    if (
        !Array.isArray(items) ||
        items.some(i =>
            !i ||
            typeof i !== 'object' ||
            !i.id
        )
    ) {
        throw new Error('Invalid collection data');
    }

    const temporary = COLLECTION_FILE + '.tmp';

    fs.writeFileSync(
        temporary,
        JSON.stringify(items, null, 2)
    );

    fs.renameSync(
        temporary,
        COLLECTION_FILE
    );

    return {
        success: true,
        count: items.length
    };
}

module.exports = {
    loadCollection,
    saveCollection,
    PHOTOS_DIR
};
