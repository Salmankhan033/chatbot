import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatState } from '../types';

const STORAGE_KEYS = {
  CHAT_STATE: '@chatbot_state',
};

export const storageService = {
  /**
   * Save chat state to local storage
   */
  async saveChatState(state: ChatState): Promise<void> {
    try {
      const jsonValue = JSON.stringify(state);
      await AsyncStorage.setItem(STORAGE_KEYS.CHAT_STATE, jsonValue);
    } catch (error) {
      console.error('Error saving chat state:', error);
    }
  },

  /**
   * Load chat state from local storage
   */
  async loadChatState(): Promise<ChatState | null> {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.CHAT_STATE);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error('Error loading chat state:', error);
      return null;
    }
  },

  /**
   * Clear chat state
   */
  async clearChatState(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.CHAT_STATE);
    } catch (error) {
      console.error('Error clearing chat state:', error);
    }
  },
};
