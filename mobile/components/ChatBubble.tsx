import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import COLORS from '../../constants/colors';

interface ChatBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export default function ChatBubble({ role, content, timestamp }: ChatBubbleProps) {
  const isAI = role === 'assistant';

  return (
    <View style={[styles.container, isAI ? styles.containerAI : styles.containerUser]}>
      {isAI && <Text style={styles.author}>Guru Jyotish</Text>}
      <View style={[styles.bubble, isAI ? styles.bubbleAI : styles.bubbleUser]}>
        <Text style={[styles.text, isAI ? styles.textAI : styles.textUser]}>
          {content}
        </Text>
      </View>
      {!isAI && <Text style={styles.time}>{timestamp}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxWidth: '85%',
    marginBottom: 16,
  },
  containerAI: {
    alignSelf: 'flex-start',
  },
  containerUser: {
    alignSelf: 'flex-end',
  },
  author: {
    fontFamily: 'Inter',
    fontSize: 10,
    color: COLORS.outline,
    marginLeft: 4,
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bubble: {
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
  text: {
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
  time: {
    fontFamily: 'Inter',
    fontSize: 10,
    color: COLORS.outline,
    alignSelf: 'flex-end',
    marginRight: 4,
    marginTop: 2,
  },
});
