const number = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const round = value => Number(value.toFixed(2));

function analyzeCollection(items = []) {
    const collection = (Array.isArray(items) ? items : []).map(item => {
        const low = number(item.low);
        const high = number(item.high);
        const paid = number(item.paid);
        const fee = number(item.fee);
        const shipping = number(item.shipping);
        const marketMedian = number(item.marketMedian);
        const hasMedian = marketMedian > 0 && item.manualValuation !== true;
        const estimatedValue = hasMedian ? marketMedian : (low + high) / 2;
        const sellingFee = estimatedValue * fee / 100;
        const estimatedProfit = estimatedValue - paid - sellingFee - shipping;
        return {
            name: item.name, brand: item.brand, model: item.model,
            category: item.type || item.category, condition: item.condition,
            low, high, paid, fee, shipping,
            estimatedValue: round(estimatedValue),
            estimatedSellingFee: round(sellingFee),
            estimatedProfit: round(estimatedProfit),
            valueBasis: hasMedian ? 'market median' : 'range midpoint',
            manualValuation: item.manualValuation === true,
            marketMedian: marketMedian > 0 ? marketMedian : null,
            marketAverage: item.marketAverage ?? null,
            marketCount: number(item.marketCount),
            marketSource: item.marketSource || null,
            pricingConfidence: item.pricingConfidence || null,
            marketUpdatedAt: item.marketUpdatedAt || null,
            conditionMode: item.conditionMode || null,
            marketHistory: Array.isArray(item.marketHistory) ? item.marketHistory.slice(-14) : []
        };
    });
    const sum = key => round(collection.reduce((total, item) => total + item[key], 0));
    const byValue = [...collection].sort((a,b) => b.estimatedValue - a.estimatedValue);
    const byProfit = [...collection].sort((a,b) => b.estimatedProfit - a.estimatedProfit);
    return {
        totalItems: collection.length,
        totalEstimatedValue: sum('estimatedValue'),
        totalSpent: sum('paid'),
        totalEstimatedProfit: sum('estimatedProfit'),
        mostValuable: byValue[0] || null,
        mostProfitable: byProfit[0] || null,
        profitableItems: collection.filter(item => item.estimatedProfit > 0),
        unprofitableItems: collection.filter(item => item.estimatedProfit < 0),
        items: collection
    };
}
module.exports = { analyzeCollection };
