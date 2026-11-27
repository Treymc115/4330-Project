import React from 'react';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Linking,
    ActivityIndicator
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';
import { Alert } from '../alert.js';

import { money } from '../utils/pricing';

import Btn from '../components/Btn';
import PriceGraph from '../components/PriceGraph';
import Header from '../components/Header';
import ValuePanel from '../components/ValuePanel';
import PhotoGallery from '../components/PhotoGallery';

export default function ItemDetailsScreen({
    item,
    go,
    openAssistant,
    removeItem,
    refreshMarketPrice,
    refreshingId,
    openEdit
}) {

    const hasMarketData =
        item?.marketCount > 0 &&
        item?.marketMedian != null;

    const listings = Array.isArray(item?.marketListings)
        ? item.marketListings
        : [];

    const formatDate = date => {

        if (!date) {
            return 'Date unavailable';
        }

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

    // Open marketplace listing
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
                title="Item Details"
                back="Collection"
                go={go}
            />

            <ScrollView contentContainerStyle={s.content}>

                {item && (

                    <>

                        {/* Product photo gallery */}

                        <PhotoGallery item={item}/>

                        {/* Product information */}

                        <View style={s.panel}>

                            {!item.photo && (

                                <Text style={{
                                    fontSize: 40,
                                    marginBottom: 10
                                }}>
                                    {item.emoji || '📦'}
                                </Text>

                            )}

                            <Text style={s.h2}>
                                {item.name}
                            </Text>

                            <Text style={s.small}>
                                {item.type} · {item.condition}
                            </Text>

                            {!!item.brand && (

                                <Text style={{
                                    color: C.navy,
                                    marginTop: 10
                                }}>
                                    Brand: {item.brand}
                                </Text>

                            )}

                            {!!item.model && (

                                <Text style={{
                                    color: C.navy,
                                    marginTop: 5
                                }}>
                                    Model: {item.model}
                                </Text>

                            )}

                            {!!item.description && (

                                <Text style={{
                                    color: C.muted,
                                    lineHeight: 21,
                                    marginTop: 10
                                }}>
                                    {item.description}
                                </Text>

                            )}

                        </View>

                        {/* Median market value */}

                        {hasMarketData && (

                            <ValuePanel
                                title="Median Market Value"
                                value={money(item.marketMedian)}
                                sub={`Based on ${item.marketCount} comparable sales`}
                            />

                        )}

                        {/* Estimated price range */}

                        <ValuePanel
                            title="Estimated Value"
                            value={`${money(item.low)} – ${money(item.high)}`}
                            sub={
                                item.manualValuation
                                    ? 'Manually adjusted estimate'
                                    : hasMarketData
                                    ? 'Market-based estimate; review for condition'
                                    : 'Manual estimate'
                            }
                        />

                        {/* Refresh saved market valuation */}
                        <TouchableOpacity
                            accessibilityRole="button"
                            disabled={refreshingId != null}
                            onPress={() => Alert.alert(
                                'Refresh market prices?',
                                'This replaces the saved estimated price range with market prices. Your photos and purchase costs will stay unchanged.',
                                [
                                    { text: 'Cancel', style: 'cancel' },
                                    { text: 'Refresh', onPress: () => refreshMarketPrice(item) }
                                ]
                            )}
                            style={{
                                ...s.panel,
                                flexDirection: 'row',
                                alignItems: 'center',
                                opacity: refreshingId != null ? 0.6 : 1
                            }}
                        >
                            {refreshingId === item.id ? (
                                <ActivityIndicator size="small" color={C.navy}/>
                            ) : (
                                <Ionicons name="refresh-outline" size={22} color={C.navy}/>
                            )}
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={s.h3}>
                                    {refreshingId === item.id ? 'Refreshing market prices...' : 'Refresh Market Prices'}
                                </Text>
                                <Text style={s.small}>
                                    Uses cached market sales for up to 24 hours.
                                </Text>
                            </View>
                        </TouchableOpacity>

                        {/* Market statistics */}

                        {hasMarketData && (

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
                                        marginBottom: 16
                                    }}>

                                        <Text style={s.small}>
                                            Average Sale Price
                                        </Text>

                                        <Text style={s.h2}>
                                            {item.marketAverage != null
                                                ? money(item.marketAverage)
                                                : 'Unavailable'}
                                        </Text>

                                    </View>

                                    <View style={{
                                        width: '50%',
                                        marginBottom: 16
                                    }}>

                                        <Text style={s.small}>
                                            Comparable Sales
                                        </Text>

                                        <Text style={s.h2}>
                                            {item.marketCount}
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
                                            {item.pricingConfidence || 'Unknown'}
                                        </Text>

                                    </View>

                                    <View style={{
                                        width: '50%'
                                    }}>

                                        <Text style={s.small}>
                                            Pricing Source
                                        </Text>

                                        <Text style={s.h2}>
                                            {item.marketSource || 'CompsAPI'}
                                        </Text>

                                    </View>

                                </View>

                                <Text style={{
                                    ...s.small,
                                    marginTop: 15
                                }}>
                                    Updated: {formatDate(item.marketUpdatedAt)}
                                </Text>

                            </View>

                        )}

                        {/* Real historical price graph */}

                        <PriceGraph item={item}/>

                        {/* Comparable sold listings */}

                        {listings.length > 0 && (

                            <View style={s.panel}>

                                <Text style={s.h2}>
                                    Recently Sold
                                </Text>

                                <Text style={s.small}>
                                    Comparable marketplace sales
                                </Text>

                                {listings.slice(0, 10).map(
                                    (listing, index) => (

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
                                            borderBottomColor: C.border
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
                                                fontWeight: 'bold',
                                                fontSize: 16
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
                                    {' '}of {listings.length} saved comparable sales.
                                </Text>

                            </View>

                        )}

                        {/* Action buttons */}
                        <Btn
                            title="Edit Item"
                            icon="create-outline"
                            kind="secondary"
                            disabled={refreshingId != null}
                            onPress={() => openEdit(item)}
                        />

                        <Btn
                            title="Resell Calculator"
                            icon="pricetag-outline"
                            onPress={() => go('Resell')}
                        />

                        <Btn
                            title="Ask AI"
                            kind="pink"
                            icon="chatbubble-outline"
                            onPress={() => openAssistant(item)}
                        />

                        <Btn
                            title="Remove from Collection"
                            kind="secondary"
                            icon="trash-outline"
                            onPress={() =>
                                Alert.alert(
                                    'Remove item?',
                                    `Remove ${item.name} and its saved photos?`,
                                    [
                                        {
                                            text: 'Cancel',
                                            style: 'cancel'
                                        },
                                        {
                                            text: 'Remove',
                                            style: 'destructive',
                                            onPress: () => removeItem(item)
                                        }
                                    ]
                                )
                            }
                        />

                    </>

                )}

            </ScrollView>

        </>

    );
}
