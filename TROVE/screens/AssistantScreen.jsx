
import React, { useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';
import { C } from '../styles/colors';
import { s } from '../styles/globalStyles';
import Header from '../components/Header';

export default function AssistantScreen({
    chat,
    message,
    setMessage,
    send,
    asking,
    clearChat,
    assistantItem,
    back,
    go
}) {
    const scrollRef = useRef(null);

    const suggestions = assistantItem ? [
        'Is this item worth selling?',
        'How much profit could I make?',
        'How does this compare to my other items?',
        'Write an eBay listing for this item.'
    ] : [
        'How much is my collection worth?',
        'What is my most valuable item?',
        'Which item should I sell first?',
        'How much potential profit do I have?'
    ];

    return (
        <>
            <Header
                title="Ask TROVE AI"
                back={back || 'Home'}
                go={go}
            />

            <ScrollView
                ref={scrollRef}
                contentContainerStyle={s.content}
                onContentSizeChange={() =>
                    scrollRef.current?.scrollToEnd({
                        animated: true
                    })
                }
            >

                {/* Assistant information */}
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 15
                }}>
                    <View style={{
                        backgroundColor: C.gold,
                        padding: 12,
                        borderRadius: 30
                    }}>
                        <Ionicons
                            name="sparkles"
                            size={24}
                            color={C.navy}
                        />
                    </View>

                    <View style={{ flex: 1 }}>
                        <Text style={{
                            fontSize: 18,
                            fontWeight: '700',
                            color: C.navy
                        }}>
                            TROVE AI
                        </Text>

                        <Text style={{ color: C.green }}>
                            Powered by Gemini
                        </Text>
                    </View>

                    <TouchableOpacity
                        onPress={clearChat}
                        disabled={asking}
                    >
                        <Ionicons
                            name="trash-outline"
                            size={23}
                            color={C.muted}
                        />
                    </TouchableOpacity>
                </View>

                {/* Selected product information */}
                {assistantItem && (
                    <View style={s.panel}>
                        <Text style={s.h3}>
                            Discussing Product
                        </Text>

                        <Text style={{
                            color: C.navy,
                            fontWeight: '600',
                            fontSize: 16
                        }}>
                            {assistantItem.name}
                        </Text>

                        <Text style={s.small}>
                            {assistantItem.type} ·
                            {' '}{assistantItem.condition}
                        </Text>

                        <Text style={s.small}>
                            TROVE AI has access to this item's details.
                        </Text>
                    </View>
                )}

                {/* Welcome message */}
                <View style={[
                    s.bubble,
                    {
                        backgroundColor: C.white,
                        alignSelf: 'flex-start'
                    }
                ]}>
                    <Text style={{ color: C.navy }}>
                        {assistantItem
                            ? `Hi! I can help you learn more about your ${assistantItem.name}, including its specifications, condition, and resale potential.`
                            : "Hi! I'm TROVE AI, your secondhand shopping and resale assistant. How can I help you today?"
                        }
                    </Text>
                </View>

                {/* Suggested questions */}
                {chat.length === 0 && (
                    <View style={{ marginTop: 15 }}>
                        <Text style={{
                            color: C.muted,
                            marginBottom: 10
                        }}>
                            Suggested questions
                        </Text>

                        {suggestions.map(question => (
                            <TouchableOpacity
                                key={question}
                                disabled={asking}
                                onPress={() => setMessage(question)}
                                style={{
                                    backgroundColor: C.white,
                                    borderColor: C.border,
                                    borderWidth: 1,
                                    borderRadius: 12,
                                    padding: 14,
                                    marginBottom: 8,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: 10
                                }}
                            >
                                <Ionicons
                                    name="chatbubble-outline"
                                    size={18}
                                    color={C.gold}
                                />

                                <Text style={{
                                    color: C.navy,
                                    flex: 1
                                }}>
                                    {question}
                                </Text>

                                <Ionicons
                                    name="chevron-forward"
                                    size={18}
                                    color={C.muted}
                                />
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Conversation messages */}
                {chat.map((m, i) => (
                    <View
                        key={i}
                        style={[
                            s.bubble,
                            m.who === 'you'
                                ? {
                                    backgroundColor: C.pink,
                                    alignSelf: 'flex-end'
                                }
                                : {
                                    backgroundColor: C.white,
                                    alignSelf: 'flex-start'
                                }
                        ]}
                    >
                        <Text style={{
                            color: m.who === 'you'
                                ? C.white
                                : C.navy,
                            lineHeight: 22
                        }}>
                            {m.text}
                        </Text>
                    </View>
                ))}

                {/* Loading indicator */}
                {asking && (
                    <View style={[
                        s.bubble,
                        {
                            backgroundColor: C.white,
                            alignSelf: 'flex-start',
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 10
                        }
                    ]}>
                        <ActivityIndicator
                            size="small"
                            color={C.gold}
                        />

                        <Text style={{ color: C.muted }}>
                            TROVE AI is thinking...
                        </Text>
                    </View>
                )}

            </ScrollView>

            {/* Message input */}
            <View style={s.chatBar}>

                <TextInput
                    style={[
                        s.input,
                        {
                            flex: 1,
                            marginBottom: 0
                        }
                    ]}
                    value={message}
                    onChangeText={setMessage}
                    placeholder="Ask TROVE AI..."
                    placeholderTextColor={C.muted}
                    onSubmitEditing={send}
                    editable={!asking}
                />

                <TouchableOpacity
                    onPress={send}
                    disabled={asking || !message.trim()}
                    style={[
                        s.send,
                        (asking || !message.trim()) && {
                            opacity: 0.45
                        }
                    ]}
                >
                    <Ionicons
                        name="send"
                        color={C.white}
                        size={21}
                    />
                </TouchableOpacity>

            </View>

            <Text style={{
                textAlign: 'center',
                fontSize: 11,
                color: C.muted,
                padding: 8
            }}>
                AI responses may contain inaccuracies.
            </Text>
        </>
    );
}
