# Chatbot Mobile App

React Native mobile application for real-time chatbot assistant with LLM integration.

## 📋 Overview

Cross-platform mobile app (iOS & Android) that provides a chat interface for creating support tickets through natural conversation with an AI assistant.

### Features

- 💬 Real-time chat interface with message bubbles
- 🔄 Persistent conversation state (survives app restart)
- ⚡ Low-latency responses with performance tracking
- 🌙 Dark mode support
- ♿ Accessibility features
- 🔁 Automatic and manual retry on errors
- ⏱️ Request cancellation
- 📱 Native iOS and Android support

## 🚀 Quick Start

> **Note**: Make sure you have completed the [React Native Environment Setup](https://reactnative.dev/docs/environment-setup) guide before proceeding.

### Prerequisites

1. **Backend server must be running** - See [backend README](../backend/README.md)
2. Node.js >= 18
3. React Native development environment configured
4. iOS: Xcode and CocoaPods
5. Android: Android Studio and SDK

### Installation

```bash
# Install dependencies
npm install

# iOS only - Install CocoaPods
cd ios && pod install && cd ..
```

### Configuration

Update the backend URL in `src/config/api.ts`:

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://localhost:3000',  // Change based on your setup
  // iOS Simulator: http://localhost:3000
  // Android Emulator: http://10.0.2.2:3000
  // Physical Device: http://YOUR_COMPUTER_IP:3000
};
```

## Step 1: Start Metro

```bash
npm start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## 📱 Usage

1. Launch the app
2. Start chatting with the assistant
3. Provide product name, issue description, and urgency
4. Confirm ticket creation
5. Receive ticket ID

The conversation is automatically saved and will be restored when you reopen the app.

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ChatInput.tsx    # Message input with send button
│   ├── ErrorBanner.tsx  # Error display with retry
│   ├── MessageBubble.tsx # Chat message bubble
│   └── TypingIndicator.tsx # Loading animation
├── config/
│   └── api.ts           # API configuration
├── hooks/
│   └── useChatState.ts  # Chat state management hook
├── screens/
│   └── ChatScreen.tsx   # Main chat screen
├── services/
│   ├── api.ts           # Backend API client
│   └── storage.ts       # AsyncStorage wrapper
└── types/
    └── index.ts         # TypeScript types
```

## 🎨 Components

### ChatScreen
Main screen with message list, input, and header.

### MessageBubble
Individual message display with timestamp and styling.

### TypingIndicator
Animated dots showing assistant is thinking.

### ChatInput
Text input with send button and character limit.

### ErrorBanner
Error display with retry and dismiss actions.

## 🔧 State Management

Uses custom `useChatState` hook with:
- Local state with React hooks
- AsyncStorage for persistence
- Automatic save on changes
- Session restoration on launch

## ⚡ Performance

- Optimistic UI updates
- Request cancellation
- Efficient re-renders
- Auto-scroll optimization
- Image and animation optimization

## 🐛 Troubleshooting

### Can't connect to backend
- Ensure backend is running on port 3000
- Check `API_CONFIG.BASE_URL` in `src/config/api.ts`
- For Android emulator, use `http://10.0.2.2:3000`
- For physical device, use your computer's IP address
- Check firewall settings

### App crashes on startup
- Clear app data and reinstall
- Check Metro bundler is running
- Verify all dependencies are installed
- Run `npm install` and `pod install` again

### Messages not persisting
- Check AsyncStorage permissions
- Clear app cache
- Reinstall the app

### Slow performance
- Check network connection
- Verify backend latency
- Close other apps
- Restart Metro bundler

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
