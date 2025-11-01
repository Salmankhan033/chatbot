import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface ErrorBannerProps {
  error: string;
  onRetry: () => void;
  onDismiss: () => void;
  isDarkMode: boolean;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  error,
  onRetry,
  onDismiss,
  isDarkMode,
}) => {
  return (
    <View style={[styles.container, isDarkMode && styles.containerDark]}>
      <View style={styles.content}>
        <Text style={[styles.errorText, isDarkMode && styles.errorTextDark]}>
          {error}
        </Text>
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.retryButton]}
            onPress={onRetry}
            accessibilityLabel="Retry"
            accessibilityRole="button"
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.dismissButton]}
            onPress={onDismiss}
            accessibilityLabel="Dismiss error"
            accessibilityRole="button"
          >
            <Text style={[styles.dismissButtonText, isDarkMode && styles.dismissButtonTextDark]}>
              Dismiss
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF3F3',
    borderBottomWidth: 1,
    borderBottomColor: '#FFD6D6',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  containerDark: {
    backgroundColor: '#2D1F1F',
    borderBottomColor: '#4D2828',
  },
  content: {
    flexDirection: 'column',
  },
  errorText: {
    fontSize: 14,
    color: '#D32F2F',
    marginBottom: 12,
    lineHeight: 20,
    fontWeight: '500',
  },
  errorTextDark: {
    color: '#FF6B6B',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 8,
    minWidth: 85,
    alignItems: 'center',
  },
  retryButton: {
    backgroundColor: '#FF3B30',
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  dismissButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#D32F2F',
  },
  dismissButtonText: {
    color: '#D32F2F',
    fontSize: 14,
    fontWeight: '600',
  },
  dismissButtonTextDark: {
    color: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
});
