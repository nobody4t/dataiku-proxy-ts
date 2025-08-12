import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { AnthropicRequest } from '../types';
import { RequestTransformer, ResponseTransformer } from '../transformers';
import { DataikuClient } from '../services/dataikuClient';
import crypto from 'crypto';

const router = Router();
const dataikuClient = new DataikuClient();

router.post('/messages', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const anthropicRequest = req.body as AnthropicRequest;
    
    // Validate required fields
    if (!anthropicRequest.model || !anthropicRequest.max_tokens || !anthropicRequest.messages) {
      return res.status(400).json({
        error: {
          type: 'invalid_request_error',
          message: 'Missing required fields: model, max_tokens, messages'
        }
      });
    }

    // For Dataiku LLM Mesh, the model is typically the LLM ID
    const llmId = anthropicRequest.model;
    
    // Transform Anthropic request to Dataiku LLM Mesh format
    const dataikuRequest = RequestTransformer.anthropicToDataiku(anthropicRequest, llmId);
    
    console.log('Transformed request:', JSON.stringify(dataikuRequest, null, 2));

    // Note: Dataiku LLM Mesh API doesn't support streaming in the same way
    // For now, we'll handle all requests as non-streaming
    if (anthropicRequest.stream) {
      return res.status(400).json({
        error: {
          type: 'not_supported_error',
          message: 'Streaming is not yet supported with Dataiku LLM Mesh API'
        }
      });
    }

    // Non-streaming request to Dataiku LLM Mesh
    const dataikuResponse = await dataikuClient.completion(dataikuRequest);
    
    console.log('Dataiku response:', JSON.stringify(dataikuResponse, null, 2));
    
    // Generate a unique request ID
    const requestId = `msg_${crypto.randomUUID()}`;
    
    // Transform Dataiku response to Anthropic format
    const anthropicResponse = ResponseTransformer.dataikuToAnthropic(
      dataikuResponse, 
      requestId, 
      anthropicRequest.model
    );
    
    console.log('Transformed response:', JSON.stringify(anthropicResponse, null, 2));
    
    res.json(anthropicResponse);
    
  } catch (error) {
    console.error('Messages endpoint error:', error);
    
    res.status(500).json({
      error: {
        type: 'api_error',
        message: error instanceof Error ? error.message : 'Internal server error'
      }
    });
  }
});

// Add endpoint to list available LLMs
router.get('/models', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const llms = await dataikuClient.listLLMs();
    res.json(llms);
  } catch (error) {
    console.error('Models endpoint error:', error);
    res.status(500).json({
      error: {
        type: 'api_error',
        message: error instanceof Error ? error.message : 'Internal server error'
      }
    });
  }
});

export default router;