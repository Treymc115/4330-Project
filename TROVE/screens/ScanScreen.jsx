
import React from 'react';
import {
    View,
    Text,
    ScrollView,
    Image,
    ActivityIndicator,
    TouchableOpacity
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';
import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';
import Btn from '../components/Btn';
import Header from '../components/Header';

export default function ScanScreen({
    photos,
    choosePhoto,
    removePhoto,
    go,
    handleIdentify,
    identifying
}) {
    return (
        <>
            <Header title="Scan Item" go={go} />

            <ScrollView contentContainerStyle={s.content}>

                <Text style={s.h3}>
                    Product Photos ({photos.length}/5)
                </Text>

                {photos.length === 0 ? (
                    <View style={s.cameraBox}>
                        <Ionicons
                            name="scan-outline"
                            size={100}
                            color={C.muted}
                        />

                        <Text style={s.small}>
                            Add a photo of your item
                        </Text>
                    </View>
                ) : (
                    <View style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        gap: 10,
                        marginBottom: 15
                    }}>
                        {photos.map((uri, index) => (
                            <View
                                key={index}
                                style={{
                                    width: '30%',
                                    aspectRatio: 1,
                                    position: 'relative'
                                }}
                            >
                                <Image
                                    source={{ uri }}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        borderRadius: 12
                                    }}
                                />

                                <TouchableOpacity
                                    disabled={identifying}
                                    onPress={() => removePhoto(index)}
                                    style={{
                                        position: 'absolute',
                                        top: 5,
                                        right: 5,
                                        backgroundColor: C.navy,
                                        borderRadius: 20,
                                        padding: 5
                                    }}
                                >
                                    <Ionicons
                                        name="close"
                                        size={16}
                                        color="white"
                                    />
                                </TouchableOpacity>
                            </View>
                        ))}

                        {photos.length < 5 && (
                            <TouchableOpacity
                                disabled={identifying}
                                onPress={() => choosePhoto(false)}
                                style={{
                                    width: '30%',
                                    aspectRatio: 1,
                                    borderWidth: 1,
                                    borderStyle: 'dashed',
                                    borderColor: C.muted,
                                    borderRadius: 12,
                                    justifyContent: 'center',
                                    alignItems: 'center'
                                }}
                            >
                                <Ionicons
                                    name="add"
                                    size={32}
                                    color={C.muted}
                                />

                                <Text style={s.small}>
                                    Add Photo
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                <Btn
                    title={
                        photos.length
                            ? 'Take Another Photo'
                            : 'Take Photo'
                    }
                    icon="camera"
                    onPress={() => choosePhoto(true)}
                    disabled={identifying || photos.length >= 5}
                />

                <Btn
                    title="Add from Gallery"
                    icon="images-outline"
                    kind="secondary"
                    onPress={() => choosePhoto(false)}
                    disabled={identifying || photos.length >= 5}
                />

                <Text style={s.small}>
                    Include photos from different angles,
                    logos, labels, and model numbers for
                    more accurate identification.
                </Text>

                <Text style={s.small}>
                    All photos must show the same product.
                </Text>

                {identifying && (
                    <View style={{
                        alignItems: 'center',
                        padding: 15
                    }}>
                        <ActivityIndicator
                            size="large"
                            color={C.gold}
                        />

                        <Text style={s.small}>
                            AI is analyzing your photos...
                        </Text>
                    </View>
                )}

                <Btn
                    title={
                        identifying
                            ? 'Identifying...'
                            : `Identify Item (${photos.length} Photos)`
                    }
                    onPress={handleIdentify}
                    disabled={!photos.length || identifying}
                />

            </ScrollView>
        </>
    );
}
