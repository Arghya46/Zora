import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useUserStore, ChatMessage } from '../../../store/userStore';
import COLORS from '../../../constants/colors';
import { ChevronLeft, Info, Send, Mic, PlusCircle } from 'lucide-react-native';

export default function ChatScreen() {
  const { chatMessages, addChatMessage, birthDetails, chartData, dashaData } = useUserStore();
  const [inputText, setInputText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Auto scroll chat list to bottom of list
  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [chatMessages, isStreaming]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isStreaming) return;

    // 1. Add user message
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };

    addChatMessage(userMessage);
    setInputText('');
    setIsStreaming(true);

    try {
      const baseUrl = typeof window !== 'undefined' ? '' : 'https://ais-dev-gxwzca4n3hh3scjvt7ueyu-839374442911.asia-east1.run.app';

      // Call streaming API
      const response = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, userMessage],
          birthDetails,
          chartData,
          dashaData,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to connect to the celestial server');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      
      let incomingText = '';
      const assistantMsgId = `assistant-${Date.now()}`;

      // Initialize response card placement
      const partialMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      };

      addChatMessage(partialMsg);

      if (reader) {
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const cleanLine = line.trim();
            if (!cleanLine) continue;
            
            if (cleanLine.startsWith('data: ')) {
              const dataStr = cleanLine.slice(6);
              if (dataStr === '[DONE]') continue;
              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.text) {
                  incomingText += parsed.text;
                  // Update message in-place
                  useUserStore.setState((state) => {
                    const messages = state.chatMessages.map((m) =>
                      m.id === assistantMsgId ? { ...m, content: incomingText } : m
                    );
                    return { chatMessages: messages };
                  });
                }
              } catch (e) {
                // incomplete JSON segment
              }
            }
          }
        }
      } else {
        // Fallback for non-streaming environments or direct text answers
        const data = await response.json();
        // Update
        useUserStore.setState((state) => {
          const messages = state.chatMessages.map((m) =>
            m.id === assistantMsgId ? { ...m, content: data.text || 'The skies are currently silent.' } : m
          );
          return { chatMessages: messages };
        });
      }
    } catch (err: any) {
      console.error(err);
      // Insert fallback or mock guidance from Guru Jyotish if offline
      const errorMessage: ChatMessage = {
        id: `assist-error-${Date.now()}`,
        role: 'assistant',
        content: `I feel a slight disturbance in the temporal link (offline mode). Based on your sidereal charts, you have strong spiritual markers. Let the alignment guide you with grace.`,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      };
      addChatMessage(errorMessage);
    } finally {
      setIsStreaming(false);
    }
  };

  const handleQuickPrompt = (topic: string) => {
    let query = '';
    switch (topic) {
      case 'sun':
        query = "What represents my Sun sign from a spiritual perspective?";
        break;
      case 'career':
        query = "I feel stuck in my active career path. What do the planetary placements indicate?";
        break;
      case 'love':
        query = "Can you outline love and relationship compatibility according to my houses?";
        break;
      case 'horoscope':
        query = "Elaborate more on my daily horoscope transit overview.";
        break;
      default:
        return;
    }
    handleSend(query);
  };

  return (
    <SafeAreaView id="safereaview-chat" style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backBtn}>
            <ChevronLeft size={24} color={COLORS.primary} />
          </TouchableOpacity>
          
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitial}>JG</Text>
            </View>
            <View style={styles.activeDot} />
          </View>
          
          <View style={styles.headerMeta}>
            <Text style={styles.headerName}>Guru Jyotish</Text>
            <Text style={styles.headerStatus}>Online • Cosmic Guide</Text>
          </View>
        </View>
        
        <TouchableOpacity style={styles.infoBtn}>
          <Info size={20} color={COLORS.onSurfaceVariant} />
        </TouchableOpacity>
      </View>

      {/* Chat messages layout */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.chatScroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Timestamp Header */}
          <View style={styles.timeTag}>
            <Text style={styles.timeTagText}>Today, 10:45 AM</Text>
          </View>

          {chatMessages.map((msg) => {
            const isAI = msg.role === 'assistant';
            return (
              <View
                key={msg.id}
                style={[
                  styles.msgContainer,
                  isAI ? styles.msgAI : styles.msgUser,
                ]}
              >
                {isAI && <Text style={styles.bubbleAuthor}>Guru Jyotish</Text>}
                <View
                  style={[
                    styles.msgBubble,
                    isAI ? styles.bubbleAI : styles.bubbleUser,
                  ]}
                >
                  <Text style={[styles.bubbleText, isAI ? styles.textAI : styles.textUser]}>
                    {msg.content}
                  </Text>
                </View>
                {!isAI && <Text style={styles.bubbleTime}>{msg.timestamp}</Text>}
              </View>
            );
          })}

          {/* Typing/Streaming dot indicator bubble */}
          {isStreaming && chatMessages[chatMessages.length - 1]?.role !== 'assistant' && (
            <View style={[styles.msgContainer, styles.msgAI]}>
              <Text style={styles.bubbleAuthor}>Guru Jyotish</Text>
              <View style={[styles.msgBubble, styles.bubbleAI, styles.typingBubble]}>
                <View style={styles.typingDot} />
                <View style={[styles.typingDot, styles.typingDotSecond]} />
                <View style={[styles.typingDot, styles.typingDotThird]} />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Quick Prompts Row */}
        <View style={styles.quickPromptsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickPromptsScroll}>
            <TouchableOpacity onPress={() => handleQuickPrompt('sun')} style={styles.promptBtn}>
              <Text style={styles.promptBtnText}>✨ My sun sign</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleQuickPrompt('career')} style={styles.promptBtn}>
              <Text style={styles.promptBtnText}>💼 Career path</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleQuickPrompt('love')} style={[styles.promptBtn, styles.promptBtnSecondary]}>
              <Text style={[styles.promptBtnText, styles.promptSecondaryText]}>Love compatibility</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleQuickPrompt('horoscope')} style={[styles.promptBtn, styles.promptBtnSecondary]}>
              <Text style={[styles.promptBtnText, styles.promptSecondaryText]}>Daily Horoscope</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Bottom Input Area */}
        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.addButton}>
            <PlusCircle size={24} color={COLORS.outline} />
          </TouchableOpacity>
          
          <View style={styles.inputTextWrapper}>
            <TextInput
              style={styles.textInput}
              placeholder="Ask Guru Jyotish..."
              placeholderTextColor={COLORS.outline}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={() => handleSend(inputText)}
            />
            <TouchableOpacity style={styles.micButton}>
              <Mic size={20} color={COLORS.outline} />
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity
            onPress={() => handleSend(inputText)}
            activeOpacity={0.8}
            style={styles.sendButton}
          >
            <Send size={18} color={COLORS.onPrimary} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.borderSubtle,
    backgroundColor: COLORS.surface,
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    marginLeft: -10,
    marginRight: 6,
    padding: 6,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  activeDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    backgroundColor: COLORS.greenActive,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  headerMeta: {
    justifyContent: 'center',
  },
  headerName: {
    fontFamily: 'Playfair Display',
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  headerStatus: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryContainer,
    letterSpacing: 0.2,
  },
  infoBtn: {
    padding: 4,
  },
  keyboardView: {
    flex: 1,
  },
  chatScroll: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  timeTag: {
    alignItems: 'center',
    marginBottom: 20,
  },
  timeTagText: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.outline,
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: `${COLORS.outlineVariant}30`,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  msgContainer: {
    maxWidth: '85%',
    marginBottom: 16,
  },
  msgAI: {
    alignSelf: 'flex-start',
  },
  msgUser: {
    alignSelf: 'flex-end',
  },
  bubbleAuthor: {
    fontFamily: 'Inter',
    fontSize: 10,
    color: COLORS.outline,
    marginLeft: 4,
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  msgBubble: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  bubbleAI: {
    backgroundColor: COLORS.softAmber,
    borderWidth: 0.5,
    borderColor: COLORS.outlineVariant,
    borderTopLeftRadius: 2,
  },
  bubbleUser: {
    backgroundColor: COLORS.primaryContainer,
    borderTopRightRadius: 2,
  },
  bubbleText: {
    fontFamily: 'Inter',
    fontSize: 15,
    lineHeight: 22,
  },
  textAI: {
    color: COLORS.onSurface,
  },
  textUser: {
    color: COLORS.onPrimary,
  },
  bubbleTime: {
    fontFamily: 'Inter',
    fontSize: 10,
    color: COLORS.outline,
    alignSelf: 'flex-end',
    marginRight: 4,
    marginTop: 2,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 48,
    paddingHorizontal: 16,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primaryContainer,
  },
  typingDotSecond: {
    opacity: 0.6,
  },
  typingDotThird: {
    opacity: 0.3,
  },
  quickPromptsContainer: {
    borderTopWidth: 0.5,
    borderTopColor: `${COLORS.borderSubtle}50`,
    backgroundColor:COLORS.background,
    paddingVertical: 12,
  },
  quickPromptsScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  promptBtn: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.primaryContainer,
    backgroundColor: `${COLORS.primaryContainer}08`,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  promptBtnText: {
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  promptBtnSecondary: {
    borderColor: COLORS.outlineVariant,
    backgroundColor: 'transparent',
  },
  promptSecondaryText: {
    color: COLORS.onSurfaceVariant,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.borderSubtle,
    backgroundColor: `${COLORS.surface}95`,
    paddingBottom: Platform.OS === 'ios' ? 34 : 12,
  },
  addButton: {
    padding: 4,
    marginRight: 8,
  },
  inputTextWrapper: {
    flex: 1,
    position: 'relative',
    marginRight: 12,
  },
  textInput: {
    width: '100%',
    backgroundColor: COLORS.surfaceContainerLow,
    borderWidth: 0.5,
    borderColor: COLORS.outlineVariant,
    borderRadius: 999,
    paddingVertical: 10,
    paddingLeft: 16,
    paddingRight: 40,
    fontFamily: 'Inter',
    fontSize: 15,
    color: COLORS.onSurface,
  },
  micButton: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -10 }],
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
