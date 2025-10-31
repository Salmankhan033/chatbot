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
    const productKeywords = ['app', 'website', 'mobile', 'desktop', 'api', 'service', 'platform'];
    return productKeywords.some(keyword => message.includes(keyword));
  }

  extractProduct(message) {
    // Simple extraction - in production, use NER or LLM function calling
    const patterns = [
      /(?:the\s+)?(\w+\s+app)/i,
      /(?:the\s+)?(\w+\s+website)/i,
      /(?:the\s+)?(\w+\s+platform)/i,
      /(?:the\s+)?(\w+\s+service)/i,
    ];

    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match) {
        return this.capitalize(match[1]);
      }
    }

    // Fallback: return the message itself if it's short
    if (message.length < 50) {
      return this.capitalize(message.trim());
    }

    return message.substring(0, 50).trim();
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
    const basePrompt = `You are a helpful support assistant. Your goal is to collect information to create a support ticket.

You need to collect:
1. Product name (which product/service they need help with)
2. Issue description (what problem they're experiencing)
3. Urgency level (low, medium, or high)

Be friendly, concise, and guide the conversation naturally. Ask one question at a time.`;

    switch (context.state) {
      case 'greeting':
        return basePrompt + '\n\nStart by greeting the user and asking what product they need help with.';
      
      case 'collecting_product':
        return basePrompt + '\n\nAsk the user which product or service they need help with.';
      
      case 'collecting_issue':
        return basePrompt + `\n\nProduct: ${context.product}\nAsk the user to describe the issue they're experiencing.`;
      
      case 'collecting_urgency':
        return basePrompt + `\n\nProduct: ${context.product}\nIssue: ${context.issue}\nAsk the user about the urgency level (low, medium, or high).`;
      
      case 'confirming':
        return basePrompt + `\n\nYou have collected all information:\n- Product: ${context.product}\n- Issue: ${context.issue}\n- Urgency: ${context.urgency}\n\nSummarize the ticket and ask for confirmation to submit.`;
      
      case 'complete':
        return basePrompt + `\n\nTicket ${context.ticketId} has been submitted. Thank the user and offer additional help.`;
      
      default:
        return basePrompt;
    }
  }
}

export const contextManager = new ContextManager();
