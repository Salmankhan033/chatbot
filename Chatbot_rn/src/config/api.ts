// API Configuration
export const API_CONFIG = {
  // Update this to your backend URL
  // For iOS simulator: http://localhost:3000
  // For Android emulator: http://10.0.2.2:3000
  // For physical device: http://YOUR_COMPUTER_IP:3000
  BASE_URL: 'http://10.0.2.2:3000', // Updated for Android emulator
  ENDPOINTS: {
    CREATE_SESSION: '/api/chat/session',
    SEND_MESSAGE: '/api/chat/message',
  },
  TIMEOUT: 15000, // 15 seconds
};
