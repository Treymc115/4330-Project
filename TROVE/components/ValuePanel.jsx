
import React from 'react';
import { View, Text } from 'react-native';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';

export default function ValuePanel({
    title,
    value,
    sub
}) {

    return (

        <View style={[
            s.panel,
            {
                backgroundColor: C.navy,
                borderColor: C.navy,
                padding: 20
            }
        ]}>

            <Text style={[
                s.small,
                {
                    color: C.navMuted,
                    fontWeight: '600',
                    marginTop: 0
                }
            ]}>
                {title}
            </Text>

            <Text style={[
                s.value,
                {
                    color: C.gold,
                    fontVariant: ['tabular-nums']
                }
            ]}>
                {value}
            </Text>

            {!!sub && (

                <Text style={[
                    s.small,
                    {
                        color: C.navMuted
                    }
                ]}>
                    {sub}
                </Text>

            )}

        </View>

    );
}
