// Anthropic API Types
export interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string | Array<{
    type: 'text' | 'image';
    text?: string;
    source?: {
      type: 'base64';
      media_type: string;
      data: string;
    };
  }>;
}

export interface AnthropicRequest {
  model: string;
  max_tokens: number;
  messages: AnthropicMessage[];
  temperature?: number;
  stream?: boolean;
  system?: string;
  stop_sequences?: string[];
}

export interface AnthropicResponse {
  id: string;
  type: 'message';
  role: 'assistant';
  content: Array<{
    type: 'text';
    text: string;
  }>;
  model: string;
  stop_reason: 'end_turn' | 'max_tokens' | 'stop_sequence';
  stop_sequence?: string | null;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}

// Dataiku DSS LLM Mesh REST API Types
export interface DataikuLLMMessage {
  message: string;
  role?: 'user' | 'assistant' | 'system';
}

export interface DataikuLLMRequest {
  llm_id: string;
  messages?: DataikuLLMMessage[];
  query?: string; // Alternative to messages for simple queries
  settings?: {
    temperature?: number;
    max_tokens?: number;
    [key: string]: any;
  };
}

export interface DataikuLLMResponse {
  text: string;
  success: boolean;
  error_message?: string;
}

// Configuration
export interface ProxyConfig {
  port: number;
  nodeEnv: string;
  dataikuDssUrl: string;
  dataikuDssApiKey: string;
  dataikuProjectKey: string;
  logLevel: string;
}