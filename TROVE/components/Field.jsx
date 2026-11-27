
import React, { useState } from 'react';

import {
    View,
    Text,
    TextInput
} from 'react-native';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';

export default function Field({
    label,
    value,
    onChange,
    placeholder = '',
    numeric = false
}) {

    const [focused, setFocused] = useState(false);

    return (

        <View style={{ marginBottom: 6 }}>

            <Text style={s.fieldLabel}>
                {label}
            </Text>

            <TextInput

                accessibilityLabel={label}

                value={String(value ?? '')}

                onChangeText={onChange}

                placeholder={placeholder}

                keyboardType={
                    numeric
                        ? 'decimal-pad'
                        : 'default'
                }

                placeholderTextColor={C.muted}

                onFocus={() => setFocused(true)}

                onBlur={() => setFocused(false)}

                style={[
                    s.input,

                    focused && {
                        borderColor: C.pink
                    }
                ]}

            />

        </View>

    );
}
