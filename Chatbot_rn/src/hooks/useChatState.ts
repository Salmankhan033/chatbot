import { useState, useEffect, useCallback, useRef } from 'react';
import { ChatState, Message, ChatContext } from '../types';
import { chatApi } from '../services/api';
import { storageService } from '../services/storage';

const initialContext: ChatContext = {
  product: null,
  issue: null,
  urgency: null,
  ticketId: null,
  state: 'greeting',
};

const initialState: ChatState = {
  sessionId: null,
  messages: [],
  context: initialContext,
  pending: false,
  lastLatencyMs: 0,
  error: null,
};

export const useChatState = () => {
  const [state, setState] = useState<ChatState>(initialState);
  const [isInitialized, setIsInitialized] = useState(false);
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  /**
   * Initialize chat - load from storage or create new session
   */
  const initialize = useCallback(async () => {
    try {
      // Try to load existing state
      const savedState = await storageService.loadChatState();
      
      if (savedState && savedState.sessionId) {
        setState(savedState);
        console.log('Restored session:', savedState.sessionId);
      } else {
        // Create new session
        const sessionId = await chatApi.createSession();
        const newState: ChatState = {
          ...initialState,
          sessionId,
          messages: [
            {
              id: Date.now().toString(),
              role: 'assistant',
              text: "Hi! I'm your support assistant. What product can I help you with today?",
              timestamp: Date.now(),
            },
          ],
        };
        setState(newState);
        await storageService.saveChatState(newState);
        console.log('Created new session:', sessionId);
      }
    } catch (error) {
      console.error('Failed to initialize:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to initialize',
      }));
    } finally {
      setIsInitialized(true);
    }
  }, []);

  /**
   * Send a message
   */
  const sendMessage = useCallback(async (text: string) => {
    if (!state.sessionId || !text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: text.trim(),
      timestamp: Date.now(),
    };

    // Optimistically add user message
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      pending: true,
      error: null,
    }));

    try {
      const response = await chatApi.sendMessage(
        state.sessionId,
        text.trim(),
        state.context
      );

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: response.reply,
        timestamp: Date.now(),
      };

      const newState: ChatState = {
        ...state,
        messages: [...state.messages, userMessage, assistantMessage],
        context: response.context,
        pending: false,
        lastLatencyMs: response.latencyMs,
        error: null,
      };

      setState(newState);
      await storageService.saveChatState(newState);

      console.log(`Message sent - Latency: ${response.latencyMs}ms, State: ${response.context.state}`);
    } catch (error) {
      console.error('Failed to send message:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Failed to send message';
      
      setState(prev => ({
        ...prev,
        pending: false,
        error: errorMessage,
      }));

      // Auto-retry on network errors after delay
      if (errorMessage.includes('Network') || errorMessage.includes('timeout')) {
        retryTimeoutRef.current = setTimeout(() => {
          console.log('Auto-retrying...');
          sendMessage(text);
        }, 2000);
      }
    }
  }, [state]);

  /**
   * Retry last failed message
   */
  const retry = useCallback(() => {
    const lastUserMessage = [...state.messages]
      .reverse()
      .find(msg => msg.role === 'user');
    
    if (lastUserMessage) {
      sendMessage(lastUserMessage.text);
    }
  }, [state.messages, sendMessage]);

  /**
   * Clear chat and start new session
   */
  const clearChat = useCallback(async () => {
    try {
      await storageService.clearChatState();
      const sessionId = await chatApi.createSession();
      
      const newState: ChatState = {
        ...initialState,
        sessionId,
        messages: [
          {
            id: Date.now().toString(),
            role: 'assistant',
            text: "Hi! I'm your support assistant. What product can I help you with today?",
            timestamp: Date.now(),
          },
        ],
      };
      
      setState(newState);
      await storageService.saveChatState(newState);
      console.log('Chat cleared, new session:', sessionId);
    } catch (error) {
      console.error('Failed to clear chat:', error);
    }
  }, []);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Initialize on mount
  useEffect(() => {
    initialize();
    
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [initialize]);

  // Save state on changes
  useEffect(() => {
    if (isInitialized && state.sessionId) {
      storageService.saveChatState(state);
    }
  }, [state, isInitialized]);

  return {
    state,
    isInitialized,
    sendMessage,
    retry,
    clearChat,
    clearError,
  };
};
