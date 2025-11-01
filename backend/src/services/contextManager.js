/**
 * Context Manager - Tracks conversation state and extracts information
 */

export class ContextManager {
  /**
   * Update context based on user message and current state
   */
  updateContext(currentContext, userMessage, assistantReply) {
    const newContext = { ...currentContext };
    const lowerMessage = userMessage.toLowerCase();

    switch (currentContext.state) {
      case 'greeting':
        // Check if user mentioned a product
        if (this.containsProductInfo(lowerMessage)) {
          newContext.product = this.extractProduct(userMessage);
          newContext.state = 'collecting_issue';
        } else {
          newContext.state = 'collecting_product';
        }
        break;

      case 'collecting_product':
        newContext.product = this.extractProduct(userMessage);
        newContext.state = 'collecting_issue';
        break;

      case 'collecting_issue':
        newContext.issue = this.extractIssue(userMessage);
        newContext.state = 'collecting_urgency';
        break;

      case 'collecting_urgency':
        newContext.urgency = this.extractUrgency(userMessage);
        if (newContext.urgency) {
          newContext.state = 'confirming';
        }
        break;

      case 'confirming':
        if (this.isConfirmation(lowerMessage)) {
          newContext.ticketId = this.generateTicketId();
          newContext.state = 'complete';
        } else if (this.isRejection(lowerMessage)) {
          // Reset to collecting
          newContext.state = 'collecting_product';
        }
        break;

      case 'complete':
        // Stay in complete state
        break;
    }

    return newContext;
  }

  containsProductInfo(message) {
    const trimmed = message.trim().toLowerCase();
    
    // Skip very short messages
    if (trimmed.length < 2) return false;
    
    // Skip pure greetings and acknowledgments
    const pureGreetings = ['hi', 'hello', 'hey', 'ok', 'yes', 'no', 'thanks', 'thank you', 'bye'];
    if (pureGreetings.includes(trimmed)) return false;
    
    // Skip questions that are clearly not about products
    const casualQuestions = [
      'how are you', 'who are you', 'what can you do', 'help',
      'who is', 'what is', 'where is', 'when is', 'why is'
    ];
    
    for (const q of casualQuestions) {
      if (trimmed.startsWith(q)) return false;
    }
    
    // If message contains product-related keywords, definitely accept
    const productKeywords = ['app', 'website', 'mobile', 'desktop', 'service', 'platform', 'product', 'software', 'system'];
    if (productKeywords.some(keyword => trimmed.includes(keyword))) {
      return true;
    }
    
    // Accept other meaningful messages (likely product names)
    return trimmed.length >= 3;
  }

  extractProduct(message) {
    // Simple extraction - in production, use NER or LLM function calling
    const patterns = [
      /(?:the\s+)?(\w+\s+app)/i,
      /(?:the\s+)?(\w+\s+website)/i,
      /(?:the\s+)?(\w+\s+platform)/i,
      /(?:the\s+)?(\w+\s+service)/i,
      /(?:the\s+)?(\w+\s+product)/i,
    ];

    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match) {
        return this.capitalize(match[1]);
      }
    }

    // Fallback: return the message itself if it's reasonable length
    const trimmed = message.trim();
    if (trimmed.length < 100) {
      return this.capitalize(trimmed);
    }

    return trimmed.substring(0, 100).trim();
  }

  extractIssue(message) {
    // Return the message as the issue description
    return message.trim();
  }

  extractUrgency(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('high') || lowerMessage.includes('urgent') || 
        lowerMessage.includes('critical') || lowerMessage.includes('asap')) {
      return 'high';
    }
    
    if (lowerMessage.includes('medium') || lowerMessage.includes('moderate')) {
      return 'medium';
    }
    
    if (lowerMessage.includes('low') || lowerMessage.includes('not urgent') || 
        lowerMessage.includes('whenever')) {
      return 'low';
    }

    return null;
  }

  isConfirmation(message) {
    const confirmWords = ['yes', 'yeah', 'yep', 'sure', 'ok', 'okay', 'confirm', 'submit', 'go ahead', 'proceed'];
    return confirmWords.some(word => message.includes(word));
  }

  isRejection(message) {
    const rejectWords = ['no', 'nope', 'cancel', 'stop', 'wait', 'hold on'];
    return rejectWords.some(word => message.includes(word));
  }

  generateTicketId() {
    const num = Math.floor(Math.random() * 9000) + 1000;
    return `T-${num}`;
  }

  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * Build system prompt based on current context state
   */
  buildSystemPrompt(context) {
    const basePrompt = `You are a friendly, conversational support assistant helping users create support tickets.

Your goal: Naturally collect product name, issue description, and urgency level through conversation.

Key behaviors:
- Be warm, helpful, and human-like
- Answer questions the user asks (even off-topic ones briefly)
- Don't be robotic or repetitive
- Guide the conversation naturally toward ticket creation
- If user provides information, acknowledge it and move forward
- Keep responses concise (1-2 sentences)`;

    switch (context.state) {
      case 'greeting':
        return basePrompt + '\n\nCurrent task: Greet the user warmly and ask what product or service they need help with.';
      
      case 'collecting_product':
        if (!context.product) {
          return basePrompt + '\n\nCurrent task: The user hasn\'t told you which product they need help with. Ask naturally. If they ask you questions (like "how are you?" or other topics), answer briefly in a friendly way, then ask about the product.';
        }
        return basePrompt + `\n\nProduct identified: ${context.product}\nMove to asking about the issue.`;
      
      case 'collecting_issue':
        return basePrompt + `\n\nProduct: ${context.product}\nCurrent task: Ask what problem or issue they're experiencing. Be empathetic and conversational.`;
      
      case 'collecting_urgency':
        return basePrompt + `\n\nProduct: ${context.product}\nIssue: ${context.issue}\n\nCurrent task: Ask how urgent this is. Frame it naturally - "Is this urgent?" or "How critical is this?" Accept: low/medium/high, or urgent/not urgent, etc.`;
      
      case 'confirming':
        return basePrompt + `\n\nAll information collected:\n- Product: ${context.product}\n- Issue: ${context.issue}\n- Urgency: ${context.urgency}\n\nCurrent task: Summarize what you'll create and ask "Should I create this ticket?" or "Does this look correct?" Be natural.`;
      
      case 'complete':
        return basePrompt + `\n\nTicket ${context.ticketId} has been created!\n\nCurrent task: Confirm the ticket was created, provide the ticket number, and ask if they need anything else. Be warm and helpful.`;
      
      default:
        return basePrompt;
    }
  }
}

export const contextManager = new ContextManager();
