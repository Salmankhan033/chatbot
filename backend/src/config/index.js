import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    model: 'gpt-3.5-turbo',
    maxTokens: 500,
    temperature: 0.7,
    timeout: 10000, // 10 seconds
  },
  cors: {
    origins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:8081'],
  },
  validation: {
    maxMessageLength: 1000,
    minMessageLength: 1,
  },
};

// Validate required environment variables
if (!config.openai.apiKey) {
  console.error('ERROR: OPENAI_API_KEY is not set in environment variables');
  console.error('Please copy .env.example to .env and add your OpenAI API key');
  process.exit(1);
}
