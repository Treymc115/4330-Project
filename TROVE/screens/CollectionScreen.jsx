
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
import Header from '../components/Header';
import ItemRow from '../components/ItemRow';
import ValuePanel from '../components/ValuePanel';

export default function CollectionScreen({
    total,
    items,
    category,
    setCategory,
    startScan,
    go,
    setSelected
}) {

    const categories = [
        'All',
        'Electronics',
        'Games',
        'Collectibles',
        'Tools',
        'Other'
    ];

    // Filter actual collection items
    const filteredItems = items.filter(item =>
        category === 'All' ||
        item.type === category
    );

    // Total purchase cost
    const totalSpent = items.reduce(
        (sum, item) =>
            sum + (Number(item.paid) || 0),
        0
    );

    // Items with available marketplace data
    const marketItems = items.filter(item =>
        item.marketCount > 0
    ).length;

    return (

        <>

            <Header
                title="My Collection"
                back="Home"
                go={go}
            />

            <ScrollView

                contentContainerStyle={s.content}

                showsVerticalScrollIndicator={false}

            >

                {/* Total collection value */}

                <ValuePanel
                    title="Total Collection Value"
                    value={money(total)}
                    sub={`${items.length} saved ${
                        items.length === 1
                            ? 'item'
                            : 'items'
                    }`}
                />

                {/* Collection statistics */}

                <View style={{
                    flexDirection: 'row',
                    gap: 12
                }}>

                    <View style={[
                        s.panel,
                        {
                            flex: 1
                        }
                    ]}>

                        <Ionicons
                            name="wallet-outline"
                            size={22}
                            color={C.navy}
                        />

                        <Text style={[
                            s.small,
                            {
                                marginTop: 8
                            }
                        ]}>
                            Total Spent
                        </Text>

                        <Text style={s.h2}>
                            {money(totalSpent)}
                        </Text>

                    </View>

                    <View style={[
                        s.panel,
                        {
                            flex: 1
                        }
                    ]}>

                        <Ionicons
                            name="analytics-outline"
                            size={22}
                            color={C.navy}
                        />

                        <Text style={[
                            s.small,
                            {
                                marginTop: 8
                            }
                        ]}>
                            Market-Valued Items
                        </Text>

                        <Text style={s.h2}>
                            {marketItems}
                        </Text>

                    </View>

                </View>

                {/* Empty collection */}

                {items.length === 0 ? (

                    <View style={[
                        s.panel,
                        {
                            alignItems: 'center',
                            paddingVertical: 35
                        }
                    ]}>

                        <Ionicons
                            name="albums-outline"
                            size={48}
                            color={C.muted}
                        />

                        <Text style={[
                            s.h2,
                            {
                                marginTop: 14
                            }
                        ]}>
                            Your collection is empty
                        </Text>

                        <Text style={[
                            s.small,
                            {
                                textAlign: 'center',
                                marginTop: 8,
                                marginBottom: 18
                            }
                        ]}>
                            Scan and save products to track
                            their value, market history and
                            potential resale profits.
                        </Text>

                        <Btn
                            title="Add Your First Item"
                            icon="add-circle-outline"
                            onPress={startScan}
                        />

                    </View>

                ) : (

                    <>

                        {/* Category filters */}

                        <Text style={s.h3}>
                            Categories
                        </Text>

                        <View style={s.chips}>

                            {categories.map(type => {

                                const count = type === 'All'

                                    ? items.length

                                    : items.filter(item =>
                                        item.type === type
                                    ).length;

                                return (

                                    <TouchableOpacity

                                        key={type}

                                        accessibilityRole="button"

                                        accessibilityState={{
                                            selected:
                                                category === type
                                        }}

                                        style={[
                                            s.chip,

                                            category === type &&
                                            s.chipOn
                                        ]}

                                        onPress={() =>
                                            setCategory(type)
                                        }

                                    >

                                        <Text style={s.chipText}>
                                            {type} ({count})
                                        </Text>

                                    </TouchableOpacity>

                                );
                            })}

                        </View>

                        {/* Collection heading */}

                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>

                            <Text style={s.h2}>
                                Saved Items
                            </Text>

                            <Text style={s.small}>
                                {filteredItems.length} {
                                    filteredItems.length === 1
                                        ? 'item'
                                        : 'items'
                                }
                            </Text>

                        </View>

                        {/* Category empty state */}

                        {filteredItems.length === 0 ? (

                            <View style={[
                                s.panel,
                                {
                                    alignItems: 'center',
                                    paddingVertical: 28
                                }
                            ]}>

                                <Ionicons
                                    name="folder-open-outline"
                                    size={40}
                                    color={C.muted}
                                />

                                <Text style={[
                                    s.h3,
                                    {
                                        marginTop: 12
                                    }
                                ]}>
                                    No items in this category
                                </Text>

                                <Text style={s.small}>
                                    Select another category
                                    or scan a new product.
                                </Text>

                                <Btn
                                    title="View All Items"
                                    kind="secondary"
                                    onPress={() =>
                                        setCategory('All')
                                    }
                                />

                            </View>

                        ) : (

                            filteredItems.map(item => (

                                <ItemRow
                                    key={item.id}
                                    i={item}
                                    go={go}
                                    setSelected={setSelected}
                                />

                            ))

                        )}

                        <Btn
                            title="Add Item"
                            icon="add-circle-outline"
                            onPress={startScan}
                        />

                    </>

                )}

            </ScrollView>

        </>

    );
}
