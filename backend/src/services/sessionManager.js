import { v4 as uuidv4 } from 'uuid';

class SessionManager {
  constructor() {
    // In-memory session storage (in production, use Redis or database)
    this.sessions = new Map();
  }

  createSession() {
    const sessionId = uuidv4();
    const session = {
      sessionId,
      createdAt: Date.now(),
      context: {
        product: null,
        issue: null,
        urgency: null,
        ticketId: null,
        state: 'greeting', // greeting | collecting_product | collecting_issue | collecting_urgency | confirming | complete
      },
      messages: [],
    };
    
    this.sessions.set(sessionId, session);
    return sessionId;
  }

  getSession(sessionId) {
    return this.sessions.get(sessionId);
  }

  updateSession(sessionId, updates) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }
    
    Object.assign(session, updates);
    this.sessions.set(sessionId, session);
    return session;
  }

  deleteSession(sessionId) {
    this.sessions.delete(sessionId);
  }

  // Clean up old sessions (older than 1 hour)
  cleanupOldSessions() {
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    for (const [sessionId, session] of this.sessions.entries()) {
      if (session.createdAt < oneHourAgo) {
        this.sessions.delete(sessionId);
      }
    }
  }
}

export const sessionManager = new SessionManager();

// Run cleanup every 10 minutes
setInterval(() => {
  sessionManager.cleanupOldSessions();
}, 10 * 60 * 1000);
