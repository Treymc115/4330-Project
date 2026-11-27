
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const { identifyProduct } = require('./recognitionService');
const { askAssistant } = require('./assistantService');
const { estimatePrice } = require('./pricingService');

const {
    loadCollection,
    saveCollection,
    PHOTOS_DIR
} = require('./storageService');

const app = express();
const PORT = 3001;

app.use(cors());

app.use(express.json({
    limit: '25mb'
}));

// Temporary image uploads
const upload = multer({

    storage: multer.memoryStorage(),

    limits: {
        fileSize: 3 * 1024 * 1024,
        files: 5
    }
});

// Backend connection test
app.get('/', (req, res) => {
    res.send('TROVE backend is running!');
});

// Gemini product identification
app.post('/identify', upload.array('images', 5), async (req, res) => {

    try {

        if (!req.files?.length) {

            return res.status(400).json({
                error: 'No images uploaded'
            });
        }

        const result = await identifyProduct(
            req.files
        );

        res.json(result);

    } catch (error) {

        console.error(
            'Identification error:',
            error.message
        );

        res.status(500).json({
            error: error.message
        });
    }
});

// TROVE AI assistant
app.post('/assistant', async (req, res) => {

    try {

        const {
            message,
            item,
            history,
            collection
        } = req.body;

        if (
            typeof message !== 'string' ||
            !message.trim()
        ) {

            return res.status(400).json({
                error: 'No message provided'
            });
        }

        const result = await askAssistant(

            message,

            item,

            Array.isArray(history)
                ? history
                : [],

            Array.isArray(collection)
                ? collection
                : []
        );

        res.json(result);

    } catch (error) {

        console.error(
            'Assistant error:',
            error.message
        );

        res.status(500).json({
            error: error.message
        });
    }
});

// Automatic market pricing
app.post('/pricing', async (req, res) => {

    try {

        if (!req.body?.name) {

            return res.status(400).json({
                error: 'No product name provided'
            });
        }

        const result = await estimatePrice(
            req.body
        );

        res.json(result);

    } catch (error) {

        console.error(
            'Pricing error:',
            error.message
        );

        res.status(500).json({
            error: error.message
        });
    }
});

// Serve permanently stored photos
app.use(

    '/collection/photos',

    express.static(PHOTOS_DIR, {

        setHeaders: res => {

            res.setHeader(
                'X-Content-Type-Options',
                'nosniff'
            );
        }
    })
);

// Retrieve saved collection
app.get('/collection', (req, res) => {

    try {

        const items = loadCollection();

        res.json({
            initialized: items !== null,
            items: items || []
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Unable to load collection'
        });
    }
});

// Initialize collection only once
app.post('/collection/init', (req, res) => {

    try {

        let items = loadCollection();

        if (items === null) {

            saveCollection(req.body.items);

            items = req.body.items;

            console.log(
                'Collection initialized:',
                items.length,
                'items'
            );
        }

        res.json({
            initialized: true,
            items
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Unable to initialize collection'
        });
    }
});

// Permanently save collection changes
app.put('/collection', (req, res) => {

    try {

        if (loadCollection() === null) {

            return res.status(409).json({
                error: 'Collection not initialized'
            });
        }

        const result = saveCollection(
            req.body.items
        );

        console.log(
            'Collection saved:',
            result.count,
            'items'
        );

        res.json(result);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Unable to save collection'
        });
    }
});

// Permanently upload product photos
app.post(
    '/collection/photo',
    upload.single('photo'),

    (req, res) => {

        try {

            if (!req.file) {

                return res.status(400).json({
                    error: 'No photo uploaded'
                });
            }

            const b = req.file.buffer;

            // Verify actual image format
            const ext =

                b.length >= 3 &&
                b[0] === 255 &&
                b[1] === 216 &&
                b[2] === 255

                    ? '.jpg'

                    : b.subarray(0, 8).equals(
                        Buffer.from([
                            137, 80, 78, 71,
                            13, 10, 26, 10
                        ])
                    )

                        ? '.png'

                        : b.toString('ascii', 0, 4) === 'RIFF' &&
                          b.toString('ascii', 8, 12) === 'WEBP'

                            ? '.webp'

                            : null;

            if (!ext) {

                return res.status(400).json({
                    error: 'Unsupported image format. Use JPEG, PNG or WebP.'
                });
            }

            // Generate unique filename from image contents
            const filename = crypto
                .createHash('sha256')
                .update(b)
                .digest('hex') + ext;

            const destination = path.join(
                PHOTOS_DIR,
                filename
            );

            // Avoid saving duplicate photos
            if (!fs.existsSync(destination)) {

                fs.writeFileSync(
                    destination,
                    b
                );
            }

            res.json({
                success: true,
                url: `/api/collection/photos/${filename}`
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                error: 'Unable to save photo'
            });
        }
    }
);

// Handle upload and server errors
app.use((error, req, res, next) => {

    if (error instanceof multer.MulterError) {

        return res.status(400).json({
            error: error.message
        });
    }

    console.error(error);

    res.status(500).json({
        error: 'Request failed'
    });
});

// Start backend
app.listen(PORT, '127.0.0.1', () => {

    console.log(
        `TROVE backend running on port ${PORT}`
    );
});
