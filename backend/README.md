# Chatbot Backend API

Node.js/Express backend for chatbot assistant with OpenAI integration.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Add your OPENAI_API_KEY to .env

# Start server
npm start

# Development mode (with auto-reload)
npm run dev
```

Server runs on `http://localhost:3000`

## 📋 Environment Variables

Create a `.env` file with:

```env
OPENAI_API_KEY=sk-...your-key-here
PORT=3000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:8081,http://localhost:19000
```

## 🏗️ Architecture

```
src/
├── config/
│   └── index.js          # Configuration management
├── middleware/
│   ├── errorHandler.js   # Global error handling
│   └── requestLogger.js  # Request logging
├── routes/
│   └── chat.js           # Chat API endpoints
├── services/
│   ├── contextManager.js # Conversation state machine
│   ├── llmService.js     # OpenAI integration
│   └── sessionManager.js # Session storage
└── server.js             # Express app setup
```

## 📡 API Endpoints

### Health Check
```http
GET /health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456
}
```

### Create Session
```http
POST /api/chat/session
```

Response:
```json
{
  "sessionId": "uuid-here"
}
```

### Send Message
```http
POST /api/chat/message
Content-Type: application/json

{
  "sessionId": "uuid",
  "message": "Hello",
  "context": {
    "product": null,
    "issue": null,
    "urgency": null,
    "ticketId": null,
    "state": "greeting"
  }
}
```

Success Response:
```json
{
  "reply": "Hi! I'm your support assistant...",
  "context": {
    "product": null,
    "issue": null,
    "urgency": null,
    "ticketId": null,
    "state": "collecting_product"
  },
  "latencyMs": 742
}
```

Error Response:
```json
{
  "error": "Error message",
  "retryAfterMs": 1000,
  "latencyMs": 500
}
```

## 🔧 Services

### LLM Service
Handles OpenAI API integration:
- Request/response formatting
- Error handling and retries
- Timeout management
- Input validation

### Context Manager
Manages conversation state:
- State machine transitions
- Information extraction
- Prompt building
- Ticket ID generation

### Session Manager
In-memory session storage:
- Create/read/update sessions
- Automatic cleanup (1 hour TTL)
- Message history

## 🛡️ Security

- API keys stored in environment variables
- CORS configuration for allowed origins
- Input validation (max 1000 chars)
- Request timeouts (10s for LLM, 15s for client)
- No sensitive data in logs

## ⚡ Performance

- Connection pooling for OpenAI API
- Minimal prompt context (last 10 messages)
- Async/await for non-blocking operations
- Request timeout handling

## 🐛 Error Handling

The backend handles:
- Network timeouts
- Rate limiting (429)
- Invalid API keys (401)
- Malformed requests (400)
- Server errors (500)

All errors include:
- Error message
- Retry delay (if applicable)
- Latency information

## 📊 Logging

Console logs include:
- Request/response timing
- Session creation/updates
- LLM latency
- Error details

Format: `[Timestamp] METHOD /path - STATUS (duration)`

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Manual testing with curl
curl -X POST http://localhost:3000/api/chat/session

curl -X POST http://localhost:3000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "your-session-id",
    "message": "Hello",
    "context": {
      "product": null,
      "issue": null,
      "urgency": null,
      "ticketId": null,
      "state": "greeting"
    }
  }'
```

## 🔄 State Machine

```
greeting → collecting_product → collecting_issue → 
collecting_urgency → confirming → complete
```

Each state has specific:
- System prompts
- Validation logic
- Extraction patterns
- Next state transitions

## 📝 Development

### Adding New LLM Providers

1. Create new service in `services/`
2. Implement same interface as `llmService.js`
3. Update config to switch providers

### Extending Context

1. Add fields to context in `contextManager.js`
2. Update state machine logic
3. Modify prompts accordingly

### Session Persistence

Current: In-memory (lost on restart)

To add database:
1. Install database client (e.g., `pg` for PostgreSQL)
2. Update `sessionManager.js` to use DB
3. Add connection config to `.env`

## 🚧 Future Improvements

- [ ] Database persistence (PostgreSQL)
- [ ] Redis for session caching
- [ ] Rate limiting middleware
- [ ] JWT authentication
- [ ] Request/response validation with Zod
- [ ] Structured logging (Winston/Pino)
- [ ] Metrics collection (Prometheus)
- [ ] API documentation (Swagger)
- [ ] Unit and integration tests
- [ ] Docker containerization

## 📄 Dependencies

- `express` - Web framework
- `cors` - CORS middleware
- `dotenv` - Environment variables
- `openai` - OpenAI API client
- `uuid` - Session ID generation

## 🔗 Related

- [Main README](../README.md)
- [Mobile App README](../Chatbot_rn/README.md)
- [OpenAI API Docs](https://platform.openai.com/docs)
