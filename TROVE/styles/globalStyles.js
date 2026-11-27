
import { StyleSheet, Platform } from 'react-native';
import { C } from './colors';

export const s = StyleSheet.create({

    app: {
        flex: 1,
        backgroundColor: C.cream,
        width: '100%',
        alignSelf: 'center',
        ...Platform.select({
            web: {
                maxWidth: 720,
                minHeight: 0
            },
            default: {}
        })
    },

    header: {
        backgroundColor: C.navy,
        paddingHorizontal: 16,
        paddingTop: Platform.OS === 'ios' ? 55 : 8,
        paddingBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: C.white
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 28,
        gap: 14
    },

    panel: {
        backgroundColor: C.white,
        borderWidth: 1,
        borderColor: C.border,
        borderRadius: 18,
        padding: 16,
        marginBottom: 2
    },

    small: {
        fontSize: 13,
        lineHeight: 19,
        color: C.muted,
        marginTop: 3
    },

    value: {
        fontSize: 27,
        color: C.navy,
        fontWeight: '800',
        marginVertical: 5
    },

    positive: {
        color: C.green,
        fontWeight: '700',
        fontSize: 13,
        marginTop: 3
    },

    btn: {
        minHeight: 52,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 9,
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginVertical: 3
    },

    primary: {
        backgroundColor: C.gold
    },

    secondary: {
        backgroundColor: C.white,
        borderColor: C.border,
        borderWidth: 1
    },

    pink: {
        backgroundColor: C.pink
    },

    btnText: {
        fontWeight: '800',
        fontSize: 15
    },

    fieldLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: C.navy,
        marginBottom: 6
    },

    input: {
        borderWidth: 1,
        borderColor: C.border,
        backgroundColor: C.white,
        borderRadius: 12,
        minHeight: 48,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15,
        color: C.navy
    },

    h2: {
        fontSize: 20,
        fontWeight: '800',
        color: C.navy
    },

    h3: {
        fontSize: 16,
        fontWeight: '800',
        color: C.navy,
        marginTop: 4,
        marginBottom: 6
    },

    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: C.white,
        borderColor: C.border,
        borderWidth: 1,
        borderRadius: 16,
        padding: 12,
        marginBottom: 6,
        gap: 10
    },

    thumb: {
        width: 64,
        height: 64,
        backgroundColor: C.cream,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
    },

    photoThumb: {
        width: '100%',
        height: '100%'
    },

    rowTitle: {
        fontWeight: '700',
        fontSize: 15,
        color: C.navy
    },

    tabBar: {
        flexDirection: 'row',
        backgroundColor: C.navy,
        paddingTop: 7,
        paddingHorizontal: 4,
        paddingBottom: Platform.OS === 'ios' ? 25 : 8,
        borderTopWidth: 1,
        borderTopColor: '#304653'
    },

    tab: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 52,
        minWidth: 0,
        gap: 3
    },

    cameraBox: {
        height: 290,
        backgroundColor: C.goldTint,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
        overflow: 'hidden'
    },

    preview: {
        width: 136,
        height: 136,
        borderRadius: 12,
        alignSelf: 'center'
    },

    chips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 7,
        marginBottom: 10
    },

    chip: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
        backgroundColor: C.white,
        borderWidth: 1,
        borderColor: C.border
    },

    chipOn: {
        backgroundColor: C.roseTint,
        borderColor: C.pink
    },

    chipText: {
        fontSize: 12,
        fontWeight: '700',
        color: C.navy
    },

    notice: {
        flexDirection: 'row',
        gap: 10,
        backgroundColor: C.goldTint,
        borderRadius: 10,
        padding: 14,
        marginVertical: 8
    },

    bubble: {
        padding: 14,
        borderRadius: 18,
        maxWidth: '90%',
        marginBottom: 9
    },

    chatBar: {
        flexDirection: 'row',
        padding: 12,
        gap: 10,
        backgroundColor: C.cream,
        borderTopWidth: 1,
        borderTopColor: C.border,
        alignItems: 'center'
    },

    send: {
        backgroundColor: C.pink,
        padding: 13,
        borderRadius: 10
    }

});
