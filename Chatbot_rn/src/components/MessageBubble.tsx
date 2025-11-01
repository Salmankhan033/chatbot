import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  isDarkMode: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isDarkMode }) => {
  const isUser = message.role === 'user';
  const isError = message.error;

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <View style={[
      styles.container,
      isUser ? styles.userContainer : styles.assistantContainer,
    ]}>
      <View style={[
        styles.bubble,
        isUser ? styles.userBubble : styles.assistantBubble,
        isError && styles.errorBubble,
        isDarkMode && (isUser ? styles.userBubbleDark : styles.assistantBubbleDark),
      ]}>
        <Text style={[
          styles.text,
          isUser ? styles.userText : styles.assistantText,
          isDarkMode && styles.textDark,
        ]}>
          {message.text}
        </Text>
        <Text style={[
          styles.timestamp,
          isUser ? styles.userTimestamp : styles.assistantTimestamp,
          isDarkMode && styles.timestampDark,
        ]}>
          {formatTime(message.timestamp)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 6,
    marginHorizontal: 16,
  },
  userContainer: {
    alignItems: 'flex-end',
  },
  assistantContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  userBubble: {
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 6,
  },
  userBubbleDark: {
    backgroundColor: '#0A84FF',
  },
  assistantBubble: {
    backgroundColor: '#F0F0F5',
    borderBottomLeftRadius: 6,
  },
  assistantBubbleDark: {
    backgroundColor: '#2C2C2E',
  },
  errorBubble: {
    backgroundColor: '#FF3B30',
  },
  text: {
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  userText: {
    color: '#FFFFFF',
  },
  assistantText: {
    color: '#000000',
  },
  textDark: {
    color: '#FFFFFF',
  },
  timestamp: {
    fontSize: 11,
    marginTop: 6,
    opacity: 0.65,
    fontWeight: '500',
  },
  userTimestamp: {
    color: '#FFFFFF',
    textAlign: 'right',
  },
  assistantTimestamp: {
    color: '#8E8E93',
  },
  timestampDark: {
    color: '#98989D',
  },
});
