
import React from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Linking
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';
import { Alert } from '../alert.js';
import { money } from '../utils/pricing';

import Btn from '../components/Btn';
import Header from '../components/Header';
import ValuePanel from '../components/ValuePanel';
import PriceGraph from '../components/PriceGraph';

export default function ResultsScreen({ draft, save, go }) {

    const hasMarketData =
        draft.marketCount > 0 &&
        draft.marketMedian != null;

    const listings = Array.isArray(draft.marketListings)
        ? draft.marketListings
        : [];

    const panel = (title, value, sub) => (
        <ValuePanel
            title={title}
            value={value}
            sub={sub}
        />
    );

    // Format the date of a completed sale
    const formatDate = date => {
        if (!date) return 'Date unavailable';

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) {
            return 'Date unavailable';
        }

        return parsed.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    // Open the original marketplace listing
    const openListing = async url => {

        if (!url || !/^https:\/\//i.test(url)) {
            return;
        }

        try {
            await Linking.openURL(url);
        } catch (error) {
            Alert.alert(
                'Unable to open listing',
                'This marketplace listing may be unavailable.'
            );
        }
    };

    return (
        <>
            <Header
                title="Valuation Results"
                back="Identify"
                go={go}
            />

            <ScrollView contentContainerStyle={s.content}>

                {/* Product information */}

                <View style={s.panel}>

                    <Text style={s.h2}>
                        {draft.name}
                    </Text>

                    <Text style={s.small}>
                        {draft.type} · {draft.condition}
                    </Text>

                    {!!draft.brand && (
                        <Text style={s.small}>
                            Brand: {draft.brand}
                        </Text>
                    )}

                    {!!draft.model && (
                        <Text style={s.small}>
                            Model: {draft.model}
                        </Text>
                    )}

                </View>

                {/* Estimated market value */}

                {hasMarketData && panel(
                    'Median Market Value',
                    money(draft.marketMedian),
                    `Based on ${draft.marketCount} comparable sales`
                )}

                {panel(
                    hasMarketData
                        ? 'Estimated Price Range'
                        : 'Manual Price Estimate',

                    `${money(draft.low)} – ${money(draft.high)}`,

                    hasMarketData
                        ? 'Review and adjust for item condition'
                        : 'Entered by you'
                )}

                {/* Market pricing statistics */}

                {hasMarketData ? (

                    <>

                        <View style={s.panel}>

                            <Text style={s.h2}>
                                Market Statistics
                            </Text>

                            <View style={{
                                flexDirection: 'row',
                                flexWrap: 'wrap',
                                marginTop: 14
                            }}>

                                <View style={{
                                    width: '50%',
                                    marginBottom: 18
                                }}>

                                    <Text style={s.small}>
                                        Average Sale Price
                                    </Text>

                                    <Text style={s.h2}>
                                        {draft.marketAverage != null
                                            ? money(draft.marketAverage)
                                            : 'Unavailable'}
                                    </Text>

                                </View>

                                <View style={{
                                    width: '50%',
                                    marginBottom: 18
                                }}>

                                    <Text style={s.small}>
                                        Comparable Sales
                                    </Text>

                                    <Text style={s.h2}>
                                        {draft.marketCount}
                                    </Text>

                                </View>

                                <View style={{
                                    width: '50%'
                                }}>

                                    <Text style={s.small}>
                                        Sample Confidence
                                    </Text>

                                    <Text style={{
                                        ...s.h2,
                                        textTransform: 'capitalize'
                                    }}>
                                        {draft.pricingConfidence || 'Unknown'}
                                    </Text>

                                </View>

                                <View style={{
                                    width: '50%'
                                }}>

                                    <Text style={s.small}>
                                        Pricing Source
                                    </Text>

                                    <Text style={s.h2}>
                                        {draft.marketSource || 'CompsAPI'}
                                    </Text>

                                </View>

                            </View>

                            <Text style={{
                                ...s.small,
                                marginTop: 16
                            }}>
                                Updated: {formatDate(draft.marketUpdatedAt)}
                            </Text>

                        </View>

                        {/* Market data information */}

                        <View style={s.notice}>

                            <Ionicons
                                name="checkmark-circle-outline"
                                size={21}
                                color={C.navy}
                            />

                            <Text style={{
                                flex: 1,
                                color: C.navy
                            }}>
                                Pricing is based on reported completed
                                marketplace sales. Actual resale value
                                may vary by condition and demand.
                            </Text>

                        </View>
                        
                        {/* Real historical price graph */}
                        <PriceGraph item={draft}/>

                        {/* Recent sold listings */}
                        <View style={s.panel}>

                            <Text style={s.h2}>
                                Recently Sold
                            </Text>

                            <Text style={s.small}>
                                Comparable marketplace sales
                            </Text>

                            {listings.length === 0 && (
                                <Text style={{
                                    ...s.small,
                                    marginTop: 12
                                }}>
                                    No individual listings available.
                                </Text>
                            )}

                            {listings.slice(0, 10).map((listing, index) => (

                                <TouchableOpacity

                                    key={`${listing.url || 'listing'}-${index}`}

                                    onPress={() =>
                                        openListing(listing.url)
                                    }

                                    disabled={!listing.url}

                                    activeOpacity={0.7}

                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        paddingVertical: 14,
                                        borderBottomWidth: 1,
                                        borderBottomColor: '#00000015'
                                    }}

                                >

                                    <View style={{
                                        flex: 1,
                                        paddingRight: 12
                                    }}>

                                        <Text
                                            numberOfLines={2}
                                            style={{
                                                color: C.navy,
                                                fontWeight: '600',
                                                fontSize: 14
                                            }}
                                        >
                                            {listing.title}
                                        </Text>

                                        <Text style={{
                                            ...s.small,
                                            marginTop: 4
                                        }}>
                                            Sold · {formatDate(listing.soldDate)}
                                        </Text>

                                    </View>

                                    <View style={{
                                        alignItems: 'flex-end'
                                    }}>

                                        <Text style={{
                                            color: C.navy,
                                            fontSize: 16,
                                            fontWeight: 'bold'
                                        }}>
                                            {money(listing.price)}
                                        </Text>

                                        {!!listing.url && (
                                            <Ionicons
                                                name="open-outline"
                                                size={16}
                                                color={C.navy}
                                            />
                                        )}

                                    </View>

                                </TouchableOpacity>

                            ))}

                            <Text style={{
                                ...s.small,
                                marginTop: 12
                            }}>
                                Showing {Math.min(listings.length, 10)}
                                {' '}of {draft.marketCount} comparable sales.
                            </Text>

                        </View>

                    </>

                ) : (

                    /* Manual pricing fallback */

                    <View style={s.notice}>

                        <Ionicons
                            name="information-circle-outline"
                            size={21}
                            color={C.navy}
                        />

                        <Text style={{
                            flex: 1,
                            color: C.navy
                        }}>
                            Market pricing is currently unavailable.
                            You can manually enter an estimated price
                            range and save this item.
                        </Text>

                    </View>

                )}

                {/* Action buttons */}

                <Btn
                    title="Save to My Collection"
                    kind="pink"
                    icon="heart-outline"
                    onPress={save}
                />

                <Btn
                    title="Back to Edit"
                    kind="secondary"
                    onPress={() => go('Identify')}
                />

            </ScrollView>
        </>
    );
}
