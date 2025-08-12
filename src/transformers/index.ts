import { 
  AnthropicRequest, 
  AnthropicResponse, 
  DataikuLLMRequest, 
  DataikuLLMResponse, 
  DataikuLLMMessage 
} from '../types';

export class RequestTransformer {
  static anthropicToDataiku(anthropicReq: AnthropicRequest, llmId: string): DataikuLLMRequest {
    const messages: DataikuLLMMessage[] = [];
    
    // Add system message if present
    if (anthropicReq.system) {
      messages.push({
        message: anthropicReq.system,
        role: 'system'
      });
    }
    
    // Transform messages
    for (const msg of anthropicReq.messages) {
      let content: string;
      
      if (typeof msg.content === 'string') {
        content = msg.content;
      } else {
        // For complex content (text + images), extract text parts only
        // Dataiku LLM Mesh may not support images in this format
        content = msg.content
          .filter(block => block.type === 'text' && block.text)
          .map(block => block.text)
          .join('\n');
      }
      
      messages.push({
        message: content,
        role: msg.role
      });
    }
    
    return {
      llm_id: llmId,
      messages: messages,
      settings: {
        temperature: anthropicReq.temperature,
        max_tokens: anthropicReq.max_tokens
      }
    };
  }
}

export class ResponseTransformer {
  static dataikuToAnthropic(dataikuResp: DataikuLLMResponse, requestId: string, model: string): AnthropicResponse {
    if (!dataikuResp.success) {
      throw new Error(dataikuResp.error_message || 'Dataiku LLM request failed');
    }
    
    return {
      id: requestId,
      type: 'message',
      role: 'assistant',
      content: [{
        type: 'text',
        text: dataikuResp.text
      }],
      model: model,
      stop_reason: 'end_turn',
      stop_sequence: null,
      usage: {
        input_tokens: 0, // Dataiku LLM Mesh doesn't provide token counts in this format
        output_tokens: 0
      }
    };
  }
}