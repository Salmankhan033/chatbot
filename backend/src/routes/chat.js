import express from 'express';
import { sessionManager } from '../services/sessionManager.js';
import { llmService } from '../services/llmService.js';
import { contextManager } from '../services/contextManager.js';

const router = express.Router();

/**
 * POST /api/chat/session
 * Initialize a new chat session
 */
router.post('/session', (req, res) => {
  try {
    const sessionId = sessionManager.createSession();
    
    console.log(`[Session] Created new session: ${sessionId}`);
    
    res.json({ sessionId });
  } catch (error) {
    console.error('[Session] Error creating session:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

/**
 * POST /api/chat/message
 * Send a message and get assistant's reply
 */
router.post('/message', async (req, res) => {
  const startTime = Date.now();
  
  try {
    const { sessionId, message, context } = req.body;

    // Validate request
    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }

    if (!message) {
      return res.status(400).json({ error: 'message is required' });
    }

    // Validate message content
    const validation = llmService.validateInput(message);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    // Get session
    const session = sessionManager.getSession(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Use provided context or session context
    const currentContext = context || session.context;

    console.log(`[Message] Session ${sessionId}, State: ${currentContext.state}, Message: "${validation.message}"`);

    // Build message history
    const messageHistory = llmService.buildMessageHistory(session.messages, validation.message);

    // Get LLM response
    let reply, latencyMs;
    try {
      const result = await llmService.getCompletion(messageHistory, currentContext);
      reply = result.reply;
      latencyMs = result.latencyMs;
      
      console.log(`[LLM] Response received in ${latencyMs}ms`);
    } catch (llmError) {
      console.error('[LLM] Error:', llmError);
      return res.status(503).json(llmError);
    }

    // Update context based on conversation
    const updatedContext = contextManager.updateContext(currentContext, validation.message, reply);

    // Save messages to session
    session.messages.push(
      { role: 'user', text: validation.message, timestamp: Date.now() },
      { role: 'assistant', text: reply, timestamp: Date.now() }
    );
    session.context = updatedContext;
    sessionManager.updateSession(sessionId, session);

    const totalLatencyMs = Date.now() - startTime;

    console.log(`[Message] Total latency: ${totalLatencyMs}ms, New state: ${updatedContext.state}`);

    // Send response
    res.json({
      reply,
      context: updatedContext,
      latencyMs: totalLatencyMs,
    });

  } catch (error) {
    console.error('[Message] Unexpected error:', error);
    const latencyMs = Date.now() - startTime;
    res.status(500).json({
      error: 'Internal server error',
      retryAfterMs: 1000,
      latencyMs,
    });
  }
});

/**
 * GET /api/chat/session/:sessionId
 * Get session details (for debugging)
 */
router.get('/session/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = sessionManager.getSession(sessionId);
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json(session);
  } catch (error) {
    console.error('[Session] Error fetching session:', error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

export default router;
