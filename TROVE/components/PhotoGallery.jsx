
import React, { useState, useEffect } from 'react';

import {
    View,
    Text,
    Image,
    ScrollView,
    TouchableOpacity
} from 'react-native';

import { C } from '../styles/colors';

export default function PhotoGallery({ item }) {

    const [selectedPhoto, setSelectedPhoto] = useState(0);

    const photos = item?.photos?.length
        ? item.photos
        : item?.photo
            ? [item.photo]
            : [];

    useEffect(() => {
        setSelectedPhoto(0);
    }, [item?.id]);

    if (!photos.length) {
        return null;
    }

    const index = Math.min(
        selectedPhoto,
        photos.length - 1
    );

    return (

        <View style={{ marginBottom: 6 }}>

            {/* Main product photo */}

            <Image

                source={{ uri: photos[index] }}

                resizeMode="contain"

                style={{
                    width: '100%',
                    height: 250,
                    borderWidth: 1,
                    borderColor: C.border,
                    backgroundColor: C.white,
                    borderRadius: 16
                }}

            />

            {/* Photo counter */}

            <Text style={{
                textAlign: 'center',
                color: C.muted,
                marginVertical: 10
            }}>
                Photo {index + 1} of {photos.length}
            </Text>

            {/* Selectable thumbnails */}

            {photos.length > 1 && (

                <ScrollView

                    horizontal

                    showsHorizontalScrollIndicator={false}

                    contentContainerStyle={{
                        gap: 10
                    }}

                >

                    {photos.map((uri, i) => (

                        <TouchableOpacity

                            key={i}

                            accessibilityRole="button"

                            accessibilityLabel={`View photo ${i + 1}`}

                            accessibilityState={{
                                selected: index === i
                            }}

                            onPress={() => setSelectedPhoto(i)}

                            style={{
                                borderWidth: 2,

                                borderColor: index === i
                                    ? C.gold
                                    : 'transparent',

                                borderRadius: 12,
                                padding: 3
                            }}

                        >

                            <Image

                                source={{ uri }}

                                resizeMode="cover"

                                style={{
                                    width: 65,
                                    height: 65,
                                    borderRadius: 8
                                }}

                            />

                        </TouchableOpacity>

                    ))}

                </ScrollView>

            )}

        </View>

    );
}
