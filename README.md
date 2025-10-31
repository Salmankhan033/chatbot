# Chatbot Assistant Integration

A real-time text chatbot mobile application with live LLM integration for creating support tickets through natural conversation.

## 📋 Overview

This project consists of:
- **React Native mobile app** - Cross-platform chat interface with persistence
- **Node.js backend API** - Secure LLM integration layer
- **OpenAI GPT-3.5** - Real-time conversational AI

### Key Features

✅ **Live LLM Integration** - Real OpenAI API calls (no mocks)  
✅ **Low Latency** - Optimized for <1.5s response times  
✅ **Persistent State** - Conversation restored after app restart  
✅ **Error Handling** - Automatic retry with manual fallback  
✅ **Request Cancellation** - Cancel in-flight requests when sending new messages  
✅ **Dark Mode** - Automatic theme switching  
✅ **Accessibility** - ARIA labels and large tap targets  
✅ **Latency Tracking** - Real-time performance metrics displayed

## 🏗️ Architecture

```
┌─────────────────┐
│  Mobile Client  │
│  (React Native) │
└────────┬────────┘
         │ HTTPS
         ▼
┌─────────────────┐
│  Backend API    │
│  (Node.js)      │
└────────┬────────┘
         │ API Key
         ▼
┌─────────────────┐
│  OpenAI API     │
│  (GPT-3.5)      │
└─────────────────┘
```

### Component Architecture

**Backend:**
- `server.js` - Express server setup
- `routes/chat.js` - API endpoints
- `services/llmService.js` - OpenAI integration
- `services/contextManager.js` - Conversation state machine
- `services/sessionManager.js` - Session storage

**Mobile:**
- `screens/ChatScreen.tsx` - Main chat interface
- `hooks/useChatState.ts` - State management
- `services/api.ts` - Backend communication
- `services/storage.ts` - Local persistence
- `components/` - Reusable UI components

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18
- npm or yarn
- React Native development environment ([Setup Guide](https://reactnative.dev/docs/environment-setup))
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY

# Start server
npm start
```

The backend will run on `http://localhost:3000`

### 2. Mobile App Setup

```bash
cd Chatbot_rn

# Install dependencies
npm install

# iOS only - Install pods
cd ios && pod install && cd ..

# Update API URL if needed
# Edit src/config/api.ts and set BASE_URL:
# - iOS Simulator: http://localhost:3000
# - Android Emulator: http://10.0.2.2:3000
# - Physical Device: http://YOUR_COMPUTER_IP:3000

# Start Metro bundler
npm start

# In another terminal:
# For iOS
npm run ios

# For Android
npm run android
```

## 📡 API Endpoints

### POST /api/chat/session
Create a new chat session.

**Response:**
```json
{
  "sessionId": "uuid"
}
```

### POST /api/chat/message
Send a message and receive assistant's reply.

**Request:**
```json
{
  "sessionId": "uuid",
  "message": "The mobile app crashes",
  "context": {
    "product": null,
    "issue": null,
    "urgency": null,
    "ticketId": null,
    "state": "greeting"
  }
}
```

**Response:**
```json
{
  "reply": "I understand you're having issues with the mobile app. Can you describe what happens when it crashes?",
  "context": {
    "product": "mobile app",
    "issue": null,
    "urgency": null,
    "ticketId": null,
    "state": "collecting_issue"
  },
  "latencyMs": 742
}
```

**Error Response:**
```json
{
  "error": "Upstream LLM timeout",
  "retryAfterMs": 1000,
  "latencyMs": 10042
}
```

## 💬 Conversation Flow

The assistant guides users through a state machine:

1. **greeting** → Welcome message
2. **collecting_product** → Ask for product name
3. **collecting_issue** → Ask for issue description
4. **collecting_urgency** → Ask for priority (low/medium/high)
5. **confirming** → Summarize and ask for confirmation
6. **complete** → Generate ticket ID and confirm

### Example Interaction

```
Assistant: Hi! I'm your support assistant. What product can I help you with today?
User: The mobile app
Assistant: Got it — which issue are you running into?
User: It crashes when I upload photos
Assistant: Understood. How urgent is this — low, medium, or high?
User: High
Assistant: I'm creating a ticket for Mobile App: crash during photo uploads (high). Submit now?
User: Yes
Assistant: Ticket #T-3847 submitted. We'll follow up shortly.
```

## ⚡ Performance

### Latency Metrics

| Metric | Target | Achieved |
|--------|--------|----------|
| Message round-trip | <1.5s | ~700-1200ms |
| UI feedback | Immediate | <50ms |
| Session initialization | <2s | ~500-800ms |

### Optimizations Applied

1. **Optimistic UI updates** - User messages appear instantly
2. **Request cancellation** - Cancel previous request when sending new message
3. **Connection pooling** - Reuse HTTP connections
4. **Minimal prompt context** - Keep last 10 messages only
5. **Async storage** - Non-blocking persistence

### Latency Display

The app shows real-time latency in the header after each message exchange. This includes:
- Network round-trip time
- LLM processing time
- Backend processing time

## 🛡️ Security

### API Key Protection
- ✅ API keys stored server-side only
- ✅ Environment variables for configuration
- ✅ `.env` excluded from git
- ✅ No keys in client code or logs

### Input Validation
- Max message length: 1000 characters
- Request timeout: 15 seconds
- Rate limiting ready (not implemented in MVP)

### CORS Configuration
- Configurable allowed origins
- Credentials support enabled

## 🔧 Error Handling

### Network Errors
- **Automatic retry** after 2 seconds for transient failures
- **Manual retry** button in error banner
- **Request cancellation** when user sends new message

### Failure Modes

| Error Type | Handling |
|------------|----------|
| Network timeout | Auto-retry after 2s, show error banner |
| LLM timeout | Show error with retry option |
| Invalid API key | Display error, no retry |
| Rate limit | Show error with retry after delay |
| Session not found | Create new session automatically |

### User Feedback
- Error banner with clear message
- Retry and dismiss actions
- Loading indicators during requests
- Typing indicator while waiting

## 💾 State Management

### Local Persistence
- **AsyncStorage** for conversation history
- **Automatic save** on every message
- **Restore on app launch**

### State Structure
```typescript
{
  sessionId: string;
  messages: Message[];
  context: {
    product: string | null;
    issue: string | null;
    urgency: 'low' | 'medium' | 'high' | null;
    ticketId: string | null;
    state: ConversationState;
  };
  pending: boolean;
  lastLatencyMs: number;
  error: string | null;
}
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] Create new session
- [ ] Send messages and receive replies
- [ ] Complete full ticket creation flow
- [ ] Test error handling (disconnect network)
- [ ] Test retry functionality
- [ ] Test app restart (persistence)
- [ ] Test dark mode
- [ ] Test on iOS and Android
- [ ] Verify latency tracking
- [ ] Test request cancellation

### Unit Tests (Future)
```bash
# Backend
cd backend
npm test

# Mobile
cd Chatbot_rn
npm test
```

## 📱 Platform Support

- **iOS**: 13.0+
- **Android**: 6.0+ (API 23)

## 🎨 UI/UX Features

### Chat Interface
- Left/right message bubbles (bot vs user)
- Timestamps on all messages
- Auto-scroll to latest message
- Typing indicator during bot response
- Empty state for new conversations

### Input
- Multi-line text input
- Character limit (1000)
- Send button (disabled when empty)
- Keyboard handling

### Accessibility
- Clear labels for all interactive elements
- Large tap targets (44x44pt minimum)
- Screen reader support
- Dark mode support

## 🔄 State Machine

```
greeting
   ↓
collecting_product
   ↓
collecting_issue
   ↓
collecting_urgency
   ↓
confirming
   ↓
complete
```

Each state has specific prompts and validation logic in `contextManager.js`.

## 📊 LLM Integration Details

### Provider: OpenAI
- **Model**: GPT-3.5-turbo
- **Max tokens**: 500
- **Temperature**: 0.7
- **Timeout**: 10 seconds

### Prompt Strategy
- **System prompt** changes based on conversation state
- **Context window** limited to last 10 messages
- **Slot filling** for product, issue, urgency
- **Confirmation step** before ticket creation

### Context Management
The backend maintains conversation context and uses it to:
1. Build appropriate system prompts
2. Extract structured information
3. Determine next conversation state
4. Generate ticket IDs

## 🚧 Known Limitations & Future Improvements

### Current Limitations
1. In-memory session storage (lost on server restart)
2. No authentication/authorization
3. No rate limiting
4. Simple text extraction (no NER)
5. No streaming responses

### Planned Improvements
1. **Database persistence** - PostgreSQL for sessions
2. **Authentication** - JWT-based user auth
3. **Rate limiting** - Per-user request limits
4. **LLM function calling** - Structured data extraction
5. **Streaming responses** - Token-by-token display
6. **Multi-language support** - i18n implementation
7. **Offline mode** - Queue messages when offline
8. **Push notifications** - Ticket status updates
9. **File attachments** - Screenshot uploads
10. **Voice input** - Speech-to-text

## 🐛 Troubleshooting

### Backend won't start
- Check if port 3000 is available
- Verify OPENAI_API_KEY is set in .env
- Run `npm install` again

### Mobile app can't connect to backend
- Verify backend is running
- Check API_CONFIG.BASE_URL in `src/config/api.ts`
- For Android emulator, use `http://10.0.2.2:3000`
- For physical device, use your computer's IP address
- Ensure firewall allows connections on port 3000

### Messages not persisting
- Check AsyncStorage permissions
- Clear app data and reinstall
- Check console for storage errors

### High latency
- Check network connection
- Verify OpenAI API status
- Consider using GPT-3.5-turbo-16k for faster responses
- Check backend logs for bottlenecks

## 📝 Development Notes

### Time Spent
- Backend setup: 30 minutes
- LLM integration: 25 minutes
- Mobile UI: 45 minutes
- State management: 30 minutes
- Error handling: 20 minutes
- Documentation: 30 minutes
- **Total: ~3 hours**

### Trade-offs Made
1. **In-memory storage** instead of database (faster development)
2. **Simple text extraction** instead of NER (good enough for MVP)
3. **No streaming** (simpler implementation)
4. **Basic styling** (functional over fancy)
5. **Limited test coverage** (manual testing only)

### What I'd Improve Next
1. Add proper database (PostgreSQL + Redis)
2. Implement LLM function calling for better extraction
3. Add streaming responses
4. Improve UI polish and animations
5. Add comprehensive test suite
6. Implement proper logging and monitoring
7. Add analytics and user feedback

## 📄 License

MIT

## 🤝 Contributing

This is a challenge project, but feedback is welcome!

## 📧 Support

For issues or questions, please check the troubleshooting section above.
