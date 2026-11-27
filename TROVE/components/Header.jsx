
import React from 'react';

import {
    View,
    Text,
    TouchableOpacity
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';

export default function Header({
    title,
    back = 'Home',
    go
}) {

    return (

        <View style={s.header}>

            <TouchableOpacity

                accessibilityRole="button"
                accessibilityLabel="Go back"

                onPress={() => go(back)}

                activeOpacity={0.7}

                style={{
                    width: 44,
                    height: 44,
                    alignItems: 'center',
                    justifyContent: 'center'
                }}

            >

                <Ionicons
                    name="arrow-back"
                    size={24}
                    color={C.white}
                />

            </TouchableOpacity>

            <Text
                style={[
                    s.headerTitle,
                    {
                        flex: 1,
                        textAlign: 'center'
                    }
                ]}
                numberOfLines={2}
            >
                {title}
            </Text>

            <View style={{ width: 44 }}/>

        </View>

    );
}
