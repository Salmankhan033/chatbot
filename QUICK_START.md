# 🚀 Quick Start Guide

Get the chatbot running in 3 steps!

## ✅ Backend is Already Running!

Your backend server is currently running on `http://localhost:3000`

## 📱 Launch the Mobile App

### Option 1: iOS Simulator (Mac only)

```bash
cd Chatbot_rn
npm start
```

Then in a **new terminal**:
```bash
cd Chatbot_rn
npm run ios
```

### Option 2: Android Emulator

**First**, update the API URL:
```bash
# Edit Chatbot_rn/src/config/api.ts
# Change BASE_URL to: 'http://10.0.2.2:3000'
```

Then run:
```bash
cd Chatbot_rn
npm start
```

In a **new terminal**:
```bash
cd Chatbot_rn
npm run android
```

## 🧪 Test the App

1. App opens with welcome message
2. Type: "The mobile app"
3. Type: "It crashes when uploading photos"
4. Type: "High"
5. Type: "Yes"
6. You should get a ticket ID like `#T-3847`

## ⚠️ Important Security Note

**Your API key was shared publicly!**

Please:
1. Go to https://platform.openai.com/api-keys
2. Revoke the key: `sk-proj-ucZ39jiW...`
3. Create a new key
4. Update `backend/.env` with the new key
5. Restart backend: `cd backend && npm start`

## 🐛 Troubleshooting

**Can't connect to backend?**
- Check backend is running (should see "Server running on: http://localhost:3000")
- For Android, use `http://10.0.2.2:3000` in `src/config/api.ts`
- For physical device, use your computer's IP address

**App won't build?**
```bash
cd Chatbot_rn
rm -rf node_modules
npm install
cd ios && pod install && cd ..
```

**Backend errors?**
- Check `.env` file exists in `backend/` folder
- Verify API key is correct
- Make sure port 3000 is not in use

## 📚 Full Documentation

- [README.md](README.md) - Complete overview
- [SETUP.md](SETUP.md) - Detailed setup
- [DEPLOYMENT_STATUS.md](DEPLOYMENT_STATUS.md) - Current status

## ✨ You're All Set!

The backend is running, dependencies are installed. Just launch the mobile app and start chatting!
