
import React, { useState, useEffect } from 'react';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Platform,
    Share
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';
import { Alert } from '../alert.js';

import {
    money,
    avg,
    buildPriceHistory
} from '../utils/pricing';

import { askAI } from '../services/aiService';

import Btn from '../components/Btn';
import Field from '../components/Field';
import Header from '../components/Header';
import ValuePanel from '../components/ValuePanel';

export default function ResellScreen({
    item,
    update,
    go
}) {

    const [marketplace, setMarketplace] = useState('eBay');
    const [listing, setListing] = useState('');
    const [generating, setGenerating] = useState(false);

    const marketplaces = [
        'eBay',
        'Facebook Marketplace',
        'Mercari',
        'General'
    ];

    // Reset generated listing when switching products
    useEffect(() => {
        setListing('');
    }, [item?.id]);

    // Resale calculator
    const resale = Number(
        item?.resale ?? (item ? avg(item) : 0)
    ) || 0;

    const paid = Number(item?.paid) || 0;
    const fee = Number(item?.fee) || 0;
    const shipping = Number(item?.shipping) || 0;

    const sellingFee = resale * (fee / 100);

    const netProfit =
        resale - paid - sellingFee - shipping;

    const hasMarketData =
        item?.marketCount > 0 &&
        item?.marketMedian != null;

    // Generate a marketplace listing using TROVE AI
    const generateListing = async () => {

        if (!item || generating) {
            return;
        }

        setGenerating(true);
        setListing('');

        try {

            const product = {
                name: item.name,
                brand: item.brand,
                model: item.model,
                category: item.type,
                subcategory: item.subcategory,
                condition: item.condition,
                description: item.description,

                low: item.low,
                high: item.high,
                paid,
                fee,
                shipping,

                resale,

                marketMedian: item.marketMedian,
                marketAverage: item.marketAverage,
                marketCount: item.marketCount,
                marketSource: item.marketSource,
                marketUpdatedAt: item.marketUpdatedAt,
                pricingConfidence: item.pricingConfidence,

                marketHistory: buildPriceHistory(
                    item.marketListings || []
                ),

                marketListings: (
                    item.marketListings || []
                ).slice(0, 10).map(sale => ({
                    title: sale.title,
                    price: sale.price,
                    soldDate: sale.soldDate,
                    condition: sale.condition
                }))
            };

            const prompt = `
Generate a resale marketplace listing for this
saved product on ${marketplace}.

Use the supplied product information and saved
market data.

Return the following sections in plain text:

LISTING TITLE
Write a clear, searchable marketplace title.
Keep the title under 80 characters for eBay.

DESCRIPTION
Write a professional product description.
Include known brand, model and condition.
Make it concise and ready to copy into a marketplace.

RECOMMENDED ASKING PRICE
Suggest a realistic starting price.

QUICK SALE PRICE
Suggest a lower price for selling more quickly.

MINIMUM OFFER
Suggest a reasonable minimum offer.

ESTIMATED NET PROFIT
Calculate potential profit using the recommended
asking price, purchase price, selling fees and shipping.

SEARCH KEYWORDS
Provide relevant search keywords.

PRICING NOTES
Briefly explain the market data, confidence,
and reasoning behind the recommended prices.

Important rules:
- Do not invent specifications or accessories.
- Do not claim the product has been tested.
- Do not claim the product works unless confirmed.
- Do not invent damage or cosmetic defects.
- Do not invent completed sales or market statistics.
- If market data is unavailable, clearly explain
  that pricing is based on the user's estimates.
- Do not guarantee the product will sell.
- Treat suggested prices as recommendations.
- Do not use Markdown, asterisks or hashtags.
- Do not include an introduction.
- Keep the listing description separate from pricing advice.

The current calculator uses:
Purchase price: $${paid}
Resale value: $${resale}
Selling fee: ${fee}%
Shipping cost: $${shipping}
Estimated profit at current resale value: $${netProfit.toFixed(2)}
`;

            const result = await askAI(
                prompt,
                product,
                [],
                []
            );

            if (!result.reply?.trim()) {
                throw new Error(
                    'No listing was generated'
                );
            }

            // Clean up unnecessary Markdown formatting
            const cleanListing = result.reply
                .replace(/\*\*/g, '')
                .replace(/^(\s*)\*\s+/gm, '$1• ')
                .replace(/^#{1,6}\s+/gm, '')
                .trim();

            setListing(cleanListing);

        } catch (error) {

            console.error(
                'Listing generation failed:',
                error
            );

            Alert.alert(
                'Generation Failed',
                'Unable to generate a listing. Please try again.'
            );

        } finally {

            setGenerating(false);
        }
    };

    // Copy listing on web or share on native devices
    const copyListing = async () => {

        if (!listing) {
            return;
        }

        try {

            if (Platform.OS === 'web') {

                if (!navigator.clipboard?.writeText) {
                    throw new Error(
                        'Clipboard unavailable'
                    );
                }

                await navigator.clipboard.writeText(
                    listing
                );

                Alert.alert(
                    'Copied',
                    'Your listing has been copied to the clipboard.'
                );

            } else {

                await Share.share({
                    message: listing
                });
            }

        } catch (error) {

            Alert.alert(
                'Unable to Copy',
                'Select the generated text to copy it manually.'
            );
        }
    };

    return (

        <>

            <Header
                title="Resell Calculator"
                back="Detail"
                go={go}
            />

            <ScrollView contentContainerStyle={s.content}>

                {item ? (

                    <>

                        {/* Product information */}

                        <Text style={s.h2}>
                            {item.name}
                        </Text>

                        <Text style={s.small}>
                            Estimate potential profit from
                            your saved item.
                        </Text>

                        {/* Market valuation */}

                        {hasMarketData && (

                            <ValuePanel
                                title="Median Market Value"
                                value={money(item.marketMedian)}
                                sub={`Based on ${item.marketCount} comparable sales`}
                            />

                        )}

                        {/* Resale calculator */}

                        <Field
                            label="Purchase Price ($)"
                            value={item.paid}
                            numeric
                            onChange={v => update('paid', v)}
                        />

                        <Field
                            label="Estimated Resale Value ($)"
                            value={item.resale ?? avg(item)}
                            numeric
                            onChange={v => update('resale', v)}
                        />

                        <Field
                            label="Marketplace Fee (%)"
                            value={item.fee}
                            numeric
                            onChange={v => update('fee', v)}
                        />

                        <Field
                            label="Shipping Cost ($)"
                            value={item.shipping}
                            numeric
                            onChange={v => update('shipping', v)}
                        />

                        {/* Selling expenses */}

                        <View style={s.panel}>

                            <Text style={s.h3}>
                                Selling Breakdown
                            </Text>

                            {[
                                ['Resale Value', resale],
                                ['Purchase Price', paid],
                                ['Marketplace Fee', sellingFee],
                                ['Shipping Cost', shipping]
                            ].map(([label, value]) => (

                                <View
                                    key={label}
                                    style={{
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                        marginTop: 12
                                    }}
                                >

                                    <Text style={s.small}>
                                        {label}
                                    </Text>

                                    <Text style={{
                                        color: C.navy,
                                        fontWeight: '600'
                                    }}>
                                        {money(value)}
                                    </Text>

                                </View>

                            ))}

                        </View>

                        <ValuePanel
                            title="Estimated Profit"
                            value={money(netProfit)}
                            sub="Before taxes and other expenses"
                        />

                        {/* AI listing generator */}

                        <View style={s.panel}>

                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                marginBottom: 8
                            }}>

                                <Ionicons
                                    name="sparkles-outline"
                                    size={24}
                                    color={C.navy}
                                />

                                <Text style={{
                                    ...s.h2,
                                    marginLeft: 8
                                }}>
                                    AI Listing Generator
                                </Text>

                            </View>

                            <Text style={s.small}>
                                Generate a ready-to-use resale
                                listing using your saved product
                                information and market data.
                            </Text>

                            <Text style={{
                                ...s.fieldLabel,
                                marginTop: 18
                            }}>
                                Select Marketplace
                            </Text>

                            <View style={s.chips}>

                                {marketplaces.map(name => (

                                    <TouchableOpacity
                                        key={name}
                                        disabled={generating}
                                        style={[
                                            s.chip,
                                            marketplace === name &&
                                            s.chipOn
                                        ]}
                                        onPress={() => {

                                            setMarketplace(name);
                                            setListing('');

                                        }}
                                    >

                                        <Text style={s.chipText}>
                                            {name}
                                        </Text>

                                    </TouchableOpacity>

                                ))}

                            </View>

                            <View style={{ marginTop: 15 }}>

                                <Btn
                                    title={
                                        generating
                                            ? 'Generating...'
                                            : 'Generate Listing'
                                    }
                                    icon="sparkles-outline"
                                    kind="pink"
                                    disabled={generating}
                                    onPress={generateListing}
                                />

                            </View>

                            {generating && (

                                <View style={{
                                    alignItems: 'center',
                                    marginTop: 20
                                }}>

                                    <ActivityIndicator
                                        size="large"
                                        color={C.navy}
                                    />

                                    <Text style={{
                                        ...s.small,
                                        marginTop: 10
                                    }}>
                                        TROVE AI is preparing
                                        your listing...
                                    </Text>

                                </View>

                            )}

                        </View>

                        {/* Generated listing */}

                        {!!listing && (

                            <View style={s.panel}>

                                <Text style={s.h2}>
                                    Generated Listing
                                </Text>

                                <Text style={s.small}>
                                    Marketplace: {marketplace}
                                </Text>

                                <View style={{
                                    marginTop: 15,
                                    marginBottom: 15
                                }}>

                                    <Text
                                        selectable
                                        style={{
                                            color: C.navy,
                                            fontSize: 14,
                                            lineHeight: 23
                                        }}
                                    >
                                        {listing}
                                    </Text>

                                </View>

                                <Btn
                                    title={
                                        Platform.OS === 'web'
                                            ? 'Copy Listing'
                                            : 'Share Listing'
                                    }
                                    icon="copy-outline"
                                    kind="pink"
                                    onPress={copyListing}
                                />

                                <Btn
                                    title="Regenerate Listing"
                                    icon="refresh-outline"
                                    kind="secondary"
                                    disabled={generating}
                                    onPress={generateListing}
                                />

                                <Text style={{
                                    ...s.small,
                                    marginTop: 12
                                }}>
                                    Review the generated listing
                                    before posting. Confirm all
                                    details and item condition.
                                </Text>

                            </View>

                        )}

                    </>

                ) : (

                    <Text>
                        No items yet. Scan an item first.
                    </Text>

                )}

            </ScrollView>

        </>

    );
}
