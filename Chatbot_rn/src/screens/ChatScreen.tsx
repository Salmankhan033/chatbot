import React, { useRef, useEffect } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChatState } from '../hooks/useChatState';
import { MessageBubble } from '../components/MessageBubble';
import { TypingIndicator } from '../components/TypingIndicator';
import { ChatInput } from '../components/ChatInput';
import { ErrorBanner } from '../components/ErrorBanner';
import { Message } from '../types';

export const ChatScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  
  const { state, isInitialized, sendMessage, retry, clearChat, clearError } = useChatState();
  const flatListRef = useRef<FlatList>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (state.messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [state.messages.length]);

  const renderMessage = ({ item }: { item: Message }) => (
    <MessageBubble message={item} isDarkMode={isDarkMode} />
  );

  const renderHeader = () => (
    <View style={[
      styles.header, 
      isDarkMode && styles.headerDark,
      { paddingTop: insets.top + 14 }
    ]}>
      <View style={styles.headerLeft}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>🤖</Text>
        </View>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, isDarkMode && styles.headerTitleDark]}>
            Support Assistant
          </Text>
          {state.context.ticketId ? (
            <Text style={[styles.ticketBadge, isDarkMode && styles.ticketBadgeDark]}>
              Ticket: {state.context.ticketId}
            </Text>
          ) : (
            <Text style={[styles.statusText, isDarkMode && styles.statusTextDark]}>
              Online • Ready to help
            </Text>
          )}
        </View>
      </View>
      <View style={styles.headerActions}>
        {state.lastLatencyMs > 0 && (
          <View style={styles.latencyBadge}>
            <Text style={[styles.latencyText, isDarkMode && styles.latencyTextDark]}>
              {state.lastLatencyMs}ms
            </Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.clearButton, isDarkMode && styles.clearButtonDark]}
          onPress={clearChat}
          accessibilityLabel="Clear chat"
          accessibilityRole="button"
        >
          <Text style={styles.clearButtonText}>
            New Chat
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFooter = () => {
    if (state.pending) {
      return <TypingIndicator isDarkMode={isDarkMode} />;
    }
    return null;
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyText, isDarkMode && styles.emptyTextDark]}>
        No messages yet
      </Text>
    </View>
  );

  if (!isInitialized) {
    return (
      <View style={[styles.loadingContainer, isDarkMode && styles.loadingContainerDark]}>
        <ActivityIndicator size="large" color={isDarkMode ? '#0A84FF' : '#007AFF'} />
        <Text style={[styles.loadingText, isDarkMode && styles.loadingTextDark]}>
          Initializing chat...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, isDarkMode && styles.containerDark]}>
      {renderHeader()}
      
      {state.error && (
        <ErrorBanner
          error={state.error}
          onRetry={retry}
          onDismiss={clearError}
          isDarkMode={isDarkMode}
        />
      )}

      <FlatList
        ref={flatListRef}
        data={state.messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.messageList,
          { paddingBottom: insets.bottom + 8 },
        ]}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      <ChatInput
        onSend={sendMessage}
        disabled={state.pending}
        isDarkMode={isDarkMode}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  containerDark: {
    backgroundColor: '#000000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingContainerDark: {
    backgroundColor: '#000000',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666666',
  },
  loadingTextDark: {
    color: '#AAAAAA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
  },
  headerDark: {
    backgroundColor: '#1C1C1E',
    borderBottomColor: '#38383A',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  headerTitleDark: {
    color: '#FFFFFF',
  },
  statusText: {
    fontSize: 12,
    color: '#34C759',
    fontWeight: '500',
  },
  statusTextDark: {
    color: '#30D158',
  },
  ticketBadge: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
  },
  ticketBadgeDark: {
    color: '#0A84FF',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  latencyBadge: {
    backgroundColor: '#F0F0F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  latencyText: {
    fontSize: 11,
    color: '#666666',
    fontWeight: '600',
  },
  latencyTextDark: {
    color: '#AAAAAA',
  },
  clearButton: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#007AFF',
    borderRadius: 16,
  },
  clearButtonDark: {
    backgroundColor: '#0A84FF',
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  messageList: {
    paddingTop: 12,
    paddingBottom: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999999',
  },
  emptyTextDark: {
    color: '#666666',
  },
});
