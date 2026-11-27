
import React from 'react';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';
import { money } from '../utils/pricing';

import Btn from '../components/Btn';
import Field from '../components/Field';
import ItemRow from '../components/ItemRow';
import ValuePanel from '../components/ValuePanel';

export default function HomeScreen({
    search,
    setSearch,
    total,
    items,
    startScan,
    go,
    setSelected
}) {

    const query = search.trim().toLowerCase();

    // Search actual saved collection items
    const filteredItems = items.filter(item => {

        const searchable = [
            item.name,
            item.brand,
            item.model,
            item.type,
            item.subcategory
        ].filter(Boolean).join(' ').toLowerCase();

        return searchable.includes(query);
    });

    const recentItems = filteredItems.slice(0, 4);

    return (

        <>

            {/* TROVE header */}

            <View style={[
                s.header,
                {
                    paddingHorizontal: 20,
                    paddingVertical: 16
                }
            ]}>

                <View>

                    <Text style={[
                        s.headerTitle,
                        {
                            color: C.gold,
                            fontSize: 28,
                            letterSpacing: 2
                        }
                    ]}>
                        TROVE
                    </Text>

                    <Text style={{
                        color: C.navMuted,
                        fontSize: 12,
                        marginTop: 3
                    }}>
                        Discover hidden value.
                    </Text>

                </View>

                <Ionicons
                    name="diamond-outline"
                    size={30}
                    color={C.gold}
                />

            </View>

            <ScrollView
                contentContainerStyle={s.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >

                {/* Collection summary */}

                <ValuePanel
                    title="Total Collection Value"
                    value={money(total)}
                    sub={`${items.length} saved ${
                        items.length === 1
                            ? 'item'
                            : 'items'
                    }`}
                />

                {/* Scan action */}

                <TouchableOpacity

                    onPress={startScan}

                    activeOpacity={0.8}

                    accessibilityRole="button"

                    style={{
                        backgroundColor: C.gold,
                        borderRadius: 18,
                        padding: 24,
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}

                >

                    <Ionicons
                        name="camera-outline"
                        size={36}
                        color={C.navy}
                    />

                    <Text style={{
                        color: C.navy,
                        fontSize: 20,
                        fontWeight: '800',
                        marginTop: 8
                    }}>
                        Scan an Item
                    </Text>

                    <Text style={{
                        color: C.navy,
                        fontSize: 13,
                        textAlign: 'center',
                        marginTop: 5
                    }}>
                        Identify products and discover their market value.
                    </Text>

                </TouchableOpacity>

                {/* Collection search */}

                {items.length > 0 && (

                    <Field
                        label="Search your items"
                        value={search}
                        onChange={setSearch}
                        placeholder="Search name, brand or model..."
                    />

                )}

                {/* Recent scans heading */}

                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>

                    <Text style={s.h2}>
                        {query
                            ? 'Search Results'
                            : 'Recent Scans'}
                    </Text>

                    {items.length > 0 && (

                        <TouchableOpacity
                            onPress={() => go('Collection')}
                            accessibilityRole="button"
                        >

                            <Text style={{
                                color: C.pink,
                                fontWeight: '700',
                                fontSize: 14
                            }}>
                                View All
                            </Text>

                        </TouchableOpacity>

                    )}

                </View>

                {/* Empty collection */}

                {items.length === 0 ? (

                    <View style={[
                        s.panel,
                        {
                            alignItems: 'center',
                            paddingVertical: 32
                        }
                    ]}>

                        <Ionicons
                            name="scan-outline"
                            size={46}
                            color={C.muted}
                        />

                        <Text style={[
                            s.h3,
                            {
                                marginTop: 14
                            }
                        ]}>
                            No recent scans
                        </Text>

                        <Text style={[
                            s.small,
                            {
                                textAlign: 'center',
                                marginBottom: 16
                            }
                        ]}>
                            Scan your first item to discover
                            its market value and start building
                            your collection.
                        </Text>

                        <Btn
                            title="Scan First Item"
                            icon="camera-outline"
                            onPress={startScan}
                        />

                    </View>

                ) : recentItems.length === 0 ? (

                    /* No matching search results */

                    <View style={[
                        s.panel,
                        {
                            alignItems: 'center',
                            paddingVertical: 25
                        }
                    ]}>

                        <Ionicons
                            name="search-outline"
                            size={36}
                            color={C.muted}
                        />

                        <Text style={s.h3}>
                            No matching items
                        </Text>

                        <Text style={s.small}>
                            Try another search.
                        </Text>

                        <Btn
                            title="Clear Search"
                            kind="secondary"
                            onPress={() => setSearch('')}
                        />

                    </View>

                ) : (

                    /* Actual recently saved products */

                    recentItems.map(item => (

                        <ItemRow
                            key={item.id}
                            i={item}
                            go={go}
                            setSelected={setSelected}
                        />

                    ))

                )}

                {items.length > 0 && (

                    <Text style={[
                        s.small,
                        {
                            textAlign: 'center'
                        }
                    ]}>
                        Collection values are estimates based on
                        available market data or your manual valuations.
                    </Text>

                )}

            </ScrollView>

        </>

    );
}
