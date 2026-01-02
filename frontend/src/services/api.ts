import axios, { AxiosInstance } from 'axios';
import {
  User,
  Questionnaire,
  StartGameRequest,
  StartGameResponse,
  SubmitGuessRequest,
  SubmitGuessResponse,
  HintRequest,
  HintResponse,
  CompleteSessionRequest,
  CompleteSessionResponse
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: '/api',
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
  }

  // User endpoints
  async registerUser(userData: Omit<User, 'userId'>): Promise<number> {
    const response = await this.api.post('/users/register', userData);
    return response.data.userId;
  }

  // Questionnaire endpoints
  async saveQuestionnaire(data: Questionnaire): Promise<void> {
    await this.api.post('/questionnaire', data);
  }

  // Game endpoints
  async startGame(data: StartGameRequest): Promise<StartGameResponse> {
    const response = await this.api.post('/game/start', data);
    return response.data;
  }

  async submitGuess(data: SubmitGuessRequest): Promise<SubmitGuessResponse> {
    const response = await this.api.post('/game/guess', data);
    return response.data;
  }

  async getHint(data: HintRequest): Promise<string> {
    const response = await this.api.post<HintResponse>('/game/hint', data);
    return response.data.hint;
  }

  async completeSession(data: CompleteSessionRequest): Promise<CompleteSessionResponse> {
    const response = await this.api.post('/game/complete', data);
    return response.data;
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.api.get('/health');
      return response.status === 200;
    } catch {
      return false;
    }
  }
}

export default new ApiService();
