import axios, { AxiosInstance } from 'axios';
import { DataikuLLMRequest, DataikuLLMResponse } from '../types';
import { config } from '../config';

export class DataikuClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.dataikuDssUrl,
      timeout: 60000, // 60 seconds timeout
      headers: {
        'Authorization': `Basic ${Buffer.from(config.dataikuDssApiKey + ':').toString('base64')}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async completion(request: DataikuLLMRequest): Promise<DataikuLLMResponse> {
    try {
      const response = await this.client.post(`/projects/${config.dataikuProjectKey}/llms/completions`, request);
      return response.data as DataikuLLMResponse;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Dataiku LLM Completions Error: ${error.response?.status} - ${error.response?.data?.error || error.message}`);
      }
      throw error;
    }
  }

  async listLLMs(purpose?: string): Promise<any> {
    try {
      const params = purpose ? { purpose } : {};
      const response = await this.client.get(`/projects/${config.dataikuProjectKey}/llms/`, { params });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Dataiku LLM List Error: ${error.response?.status} - ${error.response?.data?.error || error.message}`);
      }
      throw error;
    }
  }
}