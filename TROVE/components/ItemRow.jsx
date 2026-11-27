
import React from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    Image
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';
import { money } from '../utils/pricing';

export default function ItemRow({
    i,
    go,
    setSelected
}) {

    return (

        <TouchableOpacity

            key={i.id}

            style={s.itemRow}

            accessibilityRole="button"

            activeOpacity={0.8}

            onPress={() => {
                setSelected(i.id);
                go('Detail');
            }}

        >

            <View style={s.thumb}>

                {i.photo ? (

                    <Image
                        source={{ uri: i.photo }}
                        style={s.photoThumb}
                    />

                ) : (

                    <Text style={{ fontSize: 30 }}>
                        {i.emoji || '📦'}
                    </Text>

                )}

            </View>

            <View style={{ flex: 1 }}>

                <Text
                    style={s.rowTitle}
                    numberOfLines={2}
                >
                    {i.name}
                </Text>

                {!!i.type && (

                    <Text
                        style={s.small}
                        numberOfLines={1}
                    >
                        {i.type}
                        {i.condition
                            ? ` · ${i.condition}`
                            : ''}
                    </Text>

                )}

                <Text style={s.positive}>
                    {money(i.low)} – {money(i.high)}
                </Text>

            </View>

            <Ionicons
                name="chevron-forward"
                size={19}
                color={C.muted}
            />

        </TouchableOpacity>

    );
}
