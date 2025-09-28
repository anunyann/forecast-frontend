import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import type { LoginRequest, LoginResponse, ModelInfo, PredictRequest, PredictResponse, ApiError, PredictAdhocRequest, PredictAdhocResponse, DailyFactsRequest, DailyFactsResponse } from '@/types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api';

class ApiClient {
  private navigate?: ReturnType<typeof useNavigate>;

  setNavigate(navigate: ReturnType<typeof useNavigate>) {
    this.navigate = navigate;
  }

  private async fetchJson<T>(
    path: string,
    options: {
      method?: string;
      body?: any;
      auth?: boolean;
    } = {}
  ): Promise<T> {
    const { method = 'GET', body, auth = false } = options;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (auth) {
      const token = localStorage.getItem('auth_token');
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const config: RequestInit = {
      method,
      headers,
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${API_BASE_URL}${path}`, config);
      
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        toast({
          title: "Session expired",
          description: "Please sign in again.",
          variant: "destructive",
        });
        if (this.navigate) {
          this.navigate('/login');
        }
        throw new Error('Unauthorized');
      }

      if (!response.ok) {
        const error: ApiError = await response.json();
        throw new Error(error.msg || 'API request failed');
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        if (error.message !== 'Unauthorized') {
          toast({
            title: "Request failed",
            description: error.message,
            variant: "destructive",
          });
        }
        throw error;
      }
      throw new Error('Unknown error occurred');
    }
  }

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    return this.fetchJson<LoginResponse>('/auth/login', {
      method: 'POST',
      body: credentials,
    });
  }

  async getModelInfo(): Promise<ModelInfo> {
    return this.fetchJson<ModelInfo>('/model', { auth: true });
  }

  async predict(request: PredictRequest): Promise<PredictResponse> {
    return this.fetchJson<PredictResponse>('/predict', {
      method: 'POST',
      body: request,
      auth: true,
    });
  }

  async predictAdhoc(request: PredictAdhocRequest): Promise<PredictAdhocResponse> {
    return this.fetchJson<PredictAdhocResponse>('/predict/adhoc', {
      method: 'POST',
      body: request,
      auth: true,
    });
  }

  async addDailyFacts(request: DailyFactsRequest): Promise<DailyFactsResponse> {
    return this.fetchJson<DailyFactsResponse>('/facts/daily', {
      method: 'POST',
      body: request,
      auth: true,
    });
  }
}

export const apiClient = new ApiClient();