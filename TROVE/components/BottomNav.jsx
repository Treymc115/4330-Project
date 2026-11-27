
import React from 'react';

import {
    View,
    Text,
    TouchableOpacity
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';

const tabs = [
    ['Home', 'home-outline'],
    ['Scan', 'camera-outline'],
    ['Collection', 'albums-outline'],
    ['Resell', 'pricetag-outline'],
    ['Ask AI', 'sparkles-outline'],
    ['Profile', 'person-outline']
];

export default function BottomNav({
    page,
    startScan,
    openAssistant,
    go
}) {

    return (

        <View style={s.tabBar}>

            {tabs.map(([t, icon]) => {

                const active =
                    page === t ||

                    (
                        t === 'Scan' &&
                        ['Identify', 'Results'].includes(page)
                    ) ||

                    (
                        t === 'Collection' &&
                        [
                            'Detail',
                            'Edit',
                            'Edit Item',
                            'EditItem'
                        ].includes(page)
                    );

                return (

                    <TouchableOpacity

                        key={t}

                        style={s.tab}

                        accessibilityRole="button"

                        accessibilityState={{
                            selected: active
                        }}

                        activeOpacity={0.75}

                        onPress={() => {

                            if (t === 'Scan') {

                                startScan();

                            } else if (t === 'Ask AI') {

                                openAssistant();

                            } else {

                                go(t);
                            }
                        }}

                    >

                        <View style={{
                            backgroundColor: active
                                ? '#344855'
                                : 'transparent',

                            borderRadius: 12,
                            paddingHorizontal: 10,
                            paddingVertical: 4
                        }}>

                            <Ionicons
                                name={icon}
                                size={22}
                                color={
                                    active
                                        ? C.gold
                                        : C.navMuted
                                }
                            />

                        </View>

                        <Text style={{
                            fontSize: 10,

                            fontWeight: active
                                ? '700'
                                : '500',

                            color: active
                                ? C.gold
                                : C.navMuted
                        }}>
                            {t}
                        </Text>

                    </TouchableOpacity>

                );
            })}

        </View>

    );
}
