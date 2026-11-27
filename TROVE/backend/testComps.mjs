
import 'dotenv/config';

async function testComps() {

    try {

        const apiKey = process.env.COMPSAPI_KEY;

        if (!apiKey) {
            throw new Error('Missing CompsAPI key');
        }

        console.log('Connecting to CompsAPI...');

        // Check API key and usage limits
        const usageResponse = await fetch(
            'https://api.compsapi.com/v1/usage',
            {
                headers: {
                    'X-API-Key': apiKey
                }
            }
        );

        const usage = await usageResponse.json();

        if (!usageResponse.ok) {
            throw new Error(JSON.stringify(usage));
        }

        console.log('Authentication successful!');
        console.log('API usage:', usage);

        // Search for completed product sales
        const url = new URL(
            'https://api.compsapi.com/v1/comps'
        );

        url.search = new URLSearchParams({
            q: 'HyperX QuadCast S',
            days: '90',
            exclude: 'junk'
        });

        console.log('Searching for sold microphones...');

        const response = await fetch(url, {
            headers: {
                'X-API-Key': apiKey
            },
            signal: AbortSignal.timeout(30000)
        });

        const data = await response.json();

        if (!response.ok || data.ok === false) {
            throw new Error(JSON.stringify(data));
        }

        console.log('Search successful!');
        console.log('Matching sales:', data.count);

        console.log('\nPrice statistics:');
        console.log(data.stats);

        console.log('\nRecent sold listings:');

        for (const item of data.items || []) {
            console.log({
                title: item.title,
                price: item.price,
                condition: item.condition,
                soldDate: item.last_sold,
                url: item.url
            });
        }

    } catch (error) {
        console.error('CompsAPI error:', error.message);
    }
}

testComps();
