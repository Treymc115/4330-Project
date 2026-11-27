
import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';

export default function Btn({
    title,
    onPress,
    kind = 'primary',
    icon,
    disabled = false
}) {

    const color = kind === 'pink'
        ? C.white
        : C.navy;

    return (

        <TouchableOpacity

            accessibilityRole="button"

            accessibilityState={{
                disabled: !!disabled
            }}

            disabled={disabled}

            onPress={onPress}

            activeOpacity={0.8}

            style={[
                s.btn,
                kind === 'primary'
                    ? s.primary
                    : kind === 'pink'
                        ? s.pink
                        : s.secondary,

                disabled && { opacity: 0.45 }
            ]}

        >

            {icon && (
                <Ionicons
                    name={icon}
                    size={20}
                    color={color}
                />
            )}

            <Text style={[
                s.btnText,
                {
                    color,
                    textAlign: 'center',
                    flexShrink: 1
                }
            ]}>
                {title}
            </Text>

        </TouchableOpacity>

    );
}
