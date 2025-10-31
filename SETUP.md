# Complete Setup Guide

Step-by-step guide to get the chatbot assistant running on your machine.

## Prerequisites

Before you begin, ensure you have:

1. **Node.js** >= 18 ([Download](https://nodejs.org/))
2. **npm** (comes with Node.js)
3. **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))
4. **React Native Environment** ([Setup Guide](https://reactnative.dev/docs/environment-setup))
   - For iOS: Xcode, CocoaPods
   - For Android: Android Studio, JDK

## Step 1: Clone/Download Project

```bash
cd /path/to/chatbot
```

## Step 2: Backend Setup (5 minutes)

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env and add your OpenAI API key
# Open .env in your text editor and set:
# OPENAI_API_KEY=sk-your-actual-key-here

# Start the backend server
npm start
```

You should see:
```
🤖 Chatbot Backend Server
Server running on: http://localhost:3000
```

**Keep this terminal open!**

## Step 3: Mobile App Setup (10 minutes)

Open a **new terminal window**.

```bash
# Navigate to mobile app
cd Chatbot_rn

# Install dependencies
npm install
```

### For iOS Development

```bash
# Install CocoaPods dependencies
cd ios
pod install
cd ..
```

### For Android Development

Make sure Android Studio is installed and you have:
- Android SDK
- Android Emulator or physical device

### Configure Backend URL

Edit `src/config/api.ts`:

```typescript
export const API_CONFIG = {
  // Choose based on your setup:
  BASE_URL: 'http://localhost:3000',        // iOS Simulator
  // BASE_URL: 'http://10.0.2.2:3000',      // Android Emulator
  // BASE_URL: 'http://192.168.1.X:3000',   // Physical Device (use your IP)
};
```

To find your computer's IP address:
- **Mac**: System Preferences → Network
- **Windows**: `ipconfig` in Command Prompt
- **Linux**: `ifconfig` or `ip addr`

## Step 4: Run the App

### Start Metro Bundler

```bash
npm start
```

### Launch on iOS

Open a **new terminal** in the `Chatbot_rn` directory:

```bash
npm run ios
```

Or open `ios/Chatbot.xcworkspace` in Xcode and press Run.

### Launch on Android

Open a **new terminal** in the `Chatbot_rn` directory:

```bash
npm run android
```

Or open the `android` folder in Android Studio and press Run.

## Step 5: Test the App

1. The app should open and show "Support Assistant" at the top
2. You'll see a welcome message from the assistant
3. Type "Hello" and press send
4. You should receive a response within 1-2 seconds
5. Try the full flow:
   - Say "The mobile app"
   - Say "It crashes when uploading photos"
   - Say "High"
   - Say "Yes" to confirm
   - You should receive a ticket ID

## Verification Checklist

- [ ] Backend server running on port 3000
- [ ] Mobile app launches without errors
- [ ] Can send and receive messages
- [ ] Messages persist after closing and reopening app
- [ ] Latency shown in header (should be < 2000ms)
- [ ] Error handling works (try turning off backend)
- [ ] Dark mode works (change device settings)

## Common Issues

### Backend Issues

**"OPENAI_API_KEY is not set"**
- Make sure you created `.env` file in `backend/` directory
- Verify the API key is correct (starts with `sk-`)
- No quotes around the key in `.env`

**"Port 3000 already in use"**
- Kill the process using port 3000
- Or change PORT in `.env` to 3001 (and update mobile config)

### Mobile Issues

**"Unable to connect to backend"**
- Verify backend is running (check terminal)
- Check `API_CONFIG.BASE_URL` in `src/config/api.ts`
- For Android emulator, must use `http://10.0.2.2:3000`
- For physical device, use your computer's IP address
- Ensure firewall allows connections on port 3000

**"Command not found: pod"**
```bash
sudo gem install cocoapods
```

**Metro bundler issues**
```bash
# Clear cache
npm start -- --reset-cache
```

**Build errors**
```bash
# Clean and reinstall
rm -rf node_modules
npm install

# iOS
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..

# Android
cd android
./gradlew clean
cd ..
```

## Quick Reset

If things get messy, start fresh:

```bash
# Backend
cd backend
rm -rf node_modules
npm install

# Mobile
cd Chatbot_rn
rm -rf node_modules
npm install
cd ios
rm -rf Pods Podfile.lock
pod install
cd ../..
```

## Development Tips

### Hot Reload
- Changes to code auto-reload in the app
- If not working, press `R` in the simulator

### Debug Menu
- **iOS**: Cmd + D
- **Android**: Cmd + M (Mac) or Ctrl + M (Windows/Linux)

### View Logs
- Backend: Check the terminal where you ran `npm start`
- Mobile: Check Metro bundler terminal or device logs

### Test Error Handling
1. Stop the backend server
2. Try sending a message
3. You should see an error banner with retry button
4. Start backend again
5. Click retry - should work now

## Next Steps

- Read the [main README](README.md) for architecture details
- Check [backend README](backend/README.md) for API documentation
- Review [mobile README](Chatbot_rn/README.md) for component details
- Customize the UI and conversation flow
- Add your own features!

## Getting Help

If you're stuck:
1. Check the troubleshooting sections in each README
2. Verify all prerequisites are installed
3. Make sure you're using Node.js >= 18
4. Check that your OpenAI API key is valid and has credits
5. Review the console logs for error messages

## Success!

If you can send messages and receive responses, you're all set! 🎉

The app will:
- Save your conversation automatically
- Restore it when you reopen the app
- Show latency for each message
- Handle errors gracefully
- Work in dark mode
- Support both iOS and Android
