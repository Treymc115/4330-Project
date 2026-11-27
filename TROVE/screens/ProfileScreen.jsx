import React from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Image } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';
import { Alert } from '../alert.js';
import { money, avg } from '../utils/pricing';
import Btn from '../components/Btn';
import Field from '../components/Field';
import PriceGraph from '../components/PriceGraph';
import Header from '../components/Header';
import ItemRow from '../components/ItemRow';
import ValuePanel from '../components/ValuePanel';
export default function ProfileScreen({ go }) {
    return (<>
    <Header title="Profile" go={go}/>
    <ScrollView contentContainerStyle={s.content}>
    <View style={[s.panel, { alignItems: 'center' }]}>
    <Ionicons name="person-circle-outline" size={66} color={C.pink}/>
    <Text style={s.h2}>Demo User</Text>
    <Text style={s.small}>Local storage only — no login yet</Text>
    </View>
        {[['My Collection', 'albums-outline', 'Collection'], ['Scan History', 'time-outline', 'Collection'], ['Price Alerts', 'notifications-outline', null], ['Settings', 'settings-outline', null], ['Help & Support', 'help-circle-outline', null]].map(([t, icon, p]) => <TouchableOpacity key={t} style={s.itemRow} onPress={() => p ? go(p) : Alert.alert('Coming soon', `${t} requires additional development.`)}>
        <Ionicons name={icon} size={23} color={C.navy}/>
        <Text style={[s.rowTitle, { flex: 1, marginLeft: 12 }]}>
        {t}
        </Text>
        <Ionicons name="chevron-forward" size={18} color={C.navy}/>
        </TouchableOpacity>)}
    </ScrollView>
    </>);
}
