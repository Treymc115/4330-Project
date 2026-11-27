const vision = require('@google-cloud/vision');

const client = new vision.ImageAnnotatorClient();

async function identifyProduct(imageBuffer) {
    const [result] = await client.webDetection({
        image: {
            content: imageBuffer
        }
    });

    const detection = result.webDetection || {};

    return {
        labels: detection.bestGuessLabels || [],
        entities: detection.webEntities || [],
        matchingPages: detection.pagesWithMatchingImages || [],
        similarImages: detection.visuallySimilarImages || []
    };
}

module.exports = { identifyProduct };