import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
  apiKey?: string;
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    res.status(401).json({
      error: {
        type: 'authentication_error',
        message: 'Missing Authorization header'
      }
    });
    return;
  }

  // Extract API key from Bearer token or x-api-key header
  let apiKey: string | undefined;
  
  if (authHeader.startsWith('Bearer ')) {
    apiKey = authHeader.slice(7);
  } else if (req.headers['x-api-key']) {
    apiKey = req.headers['x-api-key'] as string;
  }

  if (!apiKey) {
    res.status(401).json({
      error: {
        type: 'authentication_error',
        message: 'Invalid authentication format'
      }
    });
    return;
  }

  // For now, we accept any API key and pass it through
  // In production, you might want to validate against a whitelist
  req.apiKey = apiKey;
  next();
}