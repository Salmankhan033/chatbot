import OpenAI from 'openai';
import { config } from '../config/index.js';
import { contextManager } from './contextManager.js';

class LLMService {
  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey,
      timeout: config.openai.timeout,
    });
  }

  /**
   * Get completion from OpenAI
   */
  async getCompletion(messages, context) {
    const startTime = Date.now();

    try {
      const systemPrompt = contextManager.buildSystemPrompt(context);
      
      const completion = await this.client.chat.completions.create({
        model: config.openai.model,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages,
        ],
        max_tokens: config.openai.maxTokens,
        temperature: config.openai.temperature,
      });

      const latencyMs = Date.now() - startTime;
      const reply = completion.choices[0]?.message?.content || 'I apologize, but I could not generate a response.';

      return {
        reply,
        latencyMs,
        usage: completion.usage,
      };
    } catch (error) {
      const latencyMs = Date.now() - startTime;
      
      // Handle specific OpenAI errors
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        throw {
          error: 'Upstream LLM timeout',
          retryAfterMs: 1000,
          latencyMs,
        };
      }

      if (error.status === 429) {
        throw {
          error: 'Rate limit exceeded',
          retryAfterMs: 2000,
          latencyMs,
        };
      }

      if (error.status === 401) {
        throw {
          error: 'Invalid API key',
          retryAfterMs: null,
          latencyMs,
        };
      }

      // Generic error
      throw {
        error: error.message || 'LLM service error',
        retryAfterMs: 1000,
        latencyMs,
      };
    }
  }

  /**
   * Validate and normalize user input
   */
  validateInput(message) {
    if (!message || typeof message !== 'string') {
      return { valid: false, error: 'Message must be a non-empty string' };
    }

    const trimmed = message.trim();

    if (trimmed.length < config.validation.minMessageLength) {
      return { valid: false, error: 'Message is too short' };
    }

    if (trimmed.length > config.validation.maxMessageLength) {
      return { valid: false, error: `Message exceeds ${config.validation.maxMessageLength} characters` };
    }

    return { valid: true, message: trimmed };
  }

  /**
   * Build conversation history for API call
   */
  buildMessageHistory(messages, newMessage) {
    // Keep last 10 messages for context (to stay within token limits)
    const recentMessages = messages.slice(-10);
    
    const formattedMessages = recentMessages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.text,
    }));

    // Add new user message
    formattedMessages.push({
      role: 'user',
      content: newMessage,
    });

    return formattedMessages;
  }
}

export const llmService = new LLMService();
