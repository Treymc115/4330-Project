export const seed = [];

export const blank = () => ({
    name: '',
    brand: '',
    model: '',
    type: 'Electronics',
    subcategory: '',
    condition: 'Used',
    description: '',
    confidence: '',
    needsMorePhotos: false,
    requestedPhotos: [],

    low: '',
    high: '',

    marketMedian: null,
    marketAverage: null,
    marketCount: 0,
    marketSource: '',
    pricingConfidence: '',
    marketUpdatedAt: null,
    marketListings: [],

    paid: '0',
    fee: '10',
    shipping: '10'
});
