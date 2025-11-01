import axios, { AxiosError } from 'axios';
import { API_CONFIG } from '../config/api';
import { SendMessageResponse, ErrorResponse, ChatContext } from '../types';

const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request cancellation
let cancelTokenSource = axios.CancelToken.source();

export const chatApi = {
  /**
   * Create a new chat session
   */
  async createSession(): Promise<string> {
    try {
      const response = await apiClient.post<{ sessionId: string }>(
        API_CONFIG.ENDPOINTS.CREATE_SESSION
      );
      return response.data.sessionId;
    } catch (error) {
      throw this.handleError(error);
    }
  },

  /**
   * Send a message and get response
   */
  async sendMessage(
    sessionId: string,
    message: string,
    context: ChatContext
  ): Promise<SendMessageResponse> {
    try {
      // Cancel previous request if still pending
      cancelTokenSource.cancel('New message sent');
      cancelTokenSource = axios.CancelToken.source();

      const response = await apiClient.post<SendMessageResponse>(
        API_CONFIG.ENDPOINTS.SEND_MESSAGE,
        {
          sessionId,
          message,
          context,
        },
        {
          cancelToken: cancelTokenSource.token,
        }
      );

      return response.data;
    } catch (error) {
      if (axios.isCancel(error)) {
        throw new Error('Request cancelled');
      }
      throw this.handleError(error);
    }
  },

  /**
   * Cancel ongoing request
   */
  cancelRequest() {
    cancelTokenSource.cancel('User cancelled');
    cancelTokenSource = axios.CancelToken.source();
  },

  /**
   * Handle API errors
   */
  handleError(error: unknown): Error {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;
      
      if (axiosError.response?.data) {
        const errorData = axiosError.response.data;
        return new Error(errorData.error || 'Server error');
      }

      if (axiosError.code === 'ECONNABORTED') {
        return new Error('Request timeout - please try again');
      }

      if (axiosError.message.includes('Network Error')) {
        return new Error('Network error - check your connection');
      }

      return new Error(axiosError.message || 'Unknown error');
    }

    if (error instanceof Error) {
      return error;
    }

    return new Error('An unexpected error occurred');
  },
};
