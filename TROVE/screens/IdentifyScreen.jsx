
import React from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Image
} from 'react-native';

import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';
import Btn from '../components/Btn';
import Field from '../components/Field';
import Header from '../components/Header';

export default function IdentifyScreen({
    photo,
    draft,
    setDraft,
    go
}) {
    return (
        <>
            <Header
                title="Identify Item"
                back="Scan"
                go={go}
            />

            <ScrollView contentContainerStyle={s.content}>

                {photo && (
                    <Image
                        source={{ uri: photo }}
                        style={s.preview}
                    />
                )}

                <Text style={s.small}>
                    Review the AI-identified item details below.
                </Text>

                <Btn
                    title="Add More Photos"
                    icon="camera"
                    kind="secondary"
                    onPress={() => go('Scan')}
                />

                {draft.confidence && (
                    <View style={s.panel}>
                        <Text style={s.h3}>
                            AI Identification
                        </Text>

                        <Text style={{
                            color: draft.confidence === 'high'
                                ? C.green
                                : C.muted,
                            fontWeight: '700'
                        }}>
                            Confidence: {draft.confidence.toUpperCase()}
                        </Text>

                        <Text style={s.small}>
                            Identification is based on the uploaded image.
                        </Text>
                    </View>
                )}

                <Field
                    label="Item Name"
                    value={draft.name}
                    onChange={v => setDraft({ ...draft, name: v })}
                />

                <Field
                    label="Brand"
                    value={draft.brand}
                    onChange={v => setDraft({ ...draft, brand: v })}
                />

                <Field
                    label="Model"
                    value={draft.model}
                    onChange={v => setDraft({ ...draft, model: v })}
                />

                <Text style={s.fieldLabel}>Category</Text>

                <View style={s.chips}>
                    {[
                        'Electronics',
                        'Games',
                        'Collectibles',
                        'Tools',
                        'Other'
                    ].map(t => (
                        <TouchableOpacity
                            key={t}
                            style={[
                                s.chip,
                                draft.type === t && s.chipOn
                            ]}
                            onPress={() => setDraft({ ...draft, type: t })}
                        >
                            <Text style={s.chipText}>{t}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Field
                    label="Subcategory"
                    value={draft.subcategory}
                    onChange={v => setDraft({ ...draft, subcategory: v })}
                />

                <Text style={s.fieldLabel}>Condition</Text>

                <View style={s.chips}>
                    {[
                        'New',
                        'Like New',
                        'Used',
                        'For Parts'
                    ].map(t => (
                        <TouchableOpacity
                            key={t}
                            style={[
                                s.chip,
                                draft.condition === t && s.chipOn
                            ]}
                            onPress={() => setDraft({ ...draft, condition: t })}
                        >
                            <Text style={s.chipText}>{t}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {draft.description && (
                    <View style={s.panel}>
                        <Text style={s.h3}>Product Description</Text>

                        <Text style={{ color: C.navy, lineHeight: 21 }}>
                            {draft.description}
                        </Text>
                    </View>
                )}

                {draft.needsMorePhotos && (
                    <View style={s.panel}>
                        <Text style={s.h3}>
                            Additional Photos Recommended
                        </Text>

                        {(draft.requestedPhotos || []).map((p, i) => (
                            <Text key={i} style={s.small}>
                                • {p}
                            </Text>
                        ))}

                        <Btn
                            title="Return to Scan"
                            kind="secondary"
                            onPress={() => go('Scan')}
                        />
                    </View>
                )}

                <Field
                    label="Estimated Low ($)"
                    value={draft.low}
                    numeric
                    onChange={v => setDraft({ ...draft, low: v })}
                />

                <Field
                    label="Estimated High ($)"
                    value={draft.high}
                    numeric
                    onChange={v => setDraft({ ...draft, high: v })}
                />

                <Btn
                    title="View Estimate"
                    onPress={() => go('Results')}
                    disabled={
                        !draft.name.trim() ||
                        !Number(draft.high) ||
                        Number(draft.high) < Number(draft.low)
                    }
                />

            </ScrollView>
        </>
    );
}
