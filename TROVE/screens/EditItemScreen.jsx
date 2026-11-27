import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';
import Btn from '../components/Btn';
import Field from '../components/Field';
import Header from '../components/Header';
import PhotoGallery from '../components/PhotoGallery';

const identityKeys = ['name', 'brand', 'model', 'type', 'subcategory', 'condition'];
const normalize = v => String(v ?? '').trim().toLowerCase();

export default function EditItemScreen({ item, saveEdit, go }) {
    const [draft, setDraft] = useState(() => ({
        ...item,
        low: String(item?.low ?? ''), high: String(item?.high ?? ''),
        paid: String(item?.paid ?? 0), fee: String(item?.fee ?? 0),
        shipping: String(item?.shipping ?? 0)
    }));
    const identityChanged = identityKeys.some(key => normalize(draft[key]) !== normalize(item?.[key]));
    const change = (key, value) => setDraft(previous => {
        const next = { ...previous, [key]: value };
        const wasChanged = identityKeys.some(k => normalize(previous[k]) !== normalize(item?.[k]));
        const nowChanged = identityKeys.some(k => normalize(next[k]) !== normalize(item?.[k]));
        if (!wasChanged && nowChanged) {
            next.low = '';
            next.high = '';
        }
        return next;
    });
    const field = (key, label, numeric = false) => <Field key={key} label={label} value={draft[key]} numeric={numeric} onChange={value => change(key, value)}/>;
    const chips = (key, label, options) => <View>
        <Text style={s.fieldLabel}>{label}</Text>
        <View style={s.chips}>
            {[...new Set([...options, ...(draft[key] ? [draft[key]] : [])])].map(value => (
                <TouchableOpacity key={value} style={[s.chip, draft[key] === value && s.chipOn]} onPress={() => change(key, value)}>
                    <Text style={s.chipText}>{value}</Text>
                </TouchableOpacity>
            ))}
        </View>
    </View>;
    const valid = !!String(draft.name ?? '').trim() && ['low','high','paid','fee','shipping'].every(key => String(draft[key] ?? '').trim() !== '' && Number.isFinite(Number(draft[key])) && Number(draft[key]) >= 0) && Number(draft.high) > 0 && Number(draft.high) >= Number(draft.low) && Number(draft.fee) <= 100;
    return <>
        <Header title="Edit Item" back="Detail" go={go}/>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
            {item ? <>
                <PhotoGallery item={item}/>
                <Text style={s.small}>Edit saved details without rescanning. Your existing photos will be kept.</Text>
                {field('name', 'Item Name')}
                {field('brand', 'Brand')}
                {field('model', 'Model')}
                {chips('type', 'Category', ['Electronics','Games','Collectibles','Tools','Other'])}
                {field('subcategory', 'Subcategory')}
                {chips('condition', 'Condition', ['New','Like New','Used','For Parts'])}
                <Text style={s.fieldLabel}>Product Description</Text>
                <TextInput value={String(draft.description ?? '')} onChangeText={v => change('description', v)} multiline style={[s.input, { minHeight: 100, textAlignVertical: 'top', marginBottom: 13 }]}/>
                {identityChanged && <View style={s.panel}><Text style={{color:C.navy}}>Product details changed. Enter a new estimate below. Old market data will be cleared when you save; use Refresh Market Prices afterward.</Text></View>}
                {field('low', 'Estimated Low ($)', true)}
                {field('high', 'Estimated High ($)', true)}
                {field('paid', 'Purchase Price ($)', true)}
                {field('fee', 'Selling Fees (%)', true)}
                {field('shipping', 'Shipping Costs ($)', true)}
                <Text style={s.small}>Changing the estimated range uses its midpoint as your collection value. Refreshing market prices replaces that manual estimate.</Text>
                <Btn title="Save Changes" kind="pink" icon="checkmark-outline" disabled={!valid} onPress={() => saveEdit(item.id, draft)}/>
                <Btn title="Cancel" kind="secondary" onPress={() => go('Detail')}/>
            </> : <Text style={s.small}>This item is no longer available.</Text>}
        </ScrollView>
    </>;
}
