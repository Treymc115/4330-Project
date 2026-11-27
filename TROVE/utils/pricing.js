export const money = n => '$' + (Number(n) || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
});

export const avg = item => {
    if (item.manualValuation !== true && item.marketMedian != null && Number.isFinite(Number(item.marketMedian)) && Number(item.marketMedian) > 0) {
        return Number(item.marketMedian);
    }
    return (Number(item.low || 0) + Number(item.high || 0)) / 2;
};

export function median(values) {
    if (!values.length) return null;
    const sorted = [...values].sort((a,b) => a-b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[middle-1] + sorted[middle])/2 : sorted[middle];
}

export function buildPriceHistory(listings = []) {
    if (!Array.isArray(listings)) return [];
    const groups = {};
    listings.forEach(listing => {
        const price = Number(listing.price);
        if (!listing.soldDate) return;
        const date = new Date(listing.soldDate);
        if (!Number.isFinite(price) || price <= 0 || Number.isNaN(date.getTime())) return;
        const day = date.getUTCDay();
        date.setUTCDate(date.getUTCDate() - (day === 0 ? 6 : day - 1));
        date.setUTCHours(0,0,0,0);
        const key = date.toISOString().slice(0,10);
        if (!groups[key]) groups[key] = [];
        groups[key].push(price);
    });
    return Object.keys(groups).sort().map(date => ({date, price: Number(median(groups[date]).toFixed(2)), count: groups[date].length}));
}
