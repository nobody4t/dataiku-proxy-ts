import morgan from 'morgan';
import { Request, Response } from 'express';

// Custom token for response time in milliseconds
morgan.token('response-time-ms', (req: Request, res: Response) => {
  const responseTime = res.getHeader('X-Response-Time');
  return responseTime ? `${responseTime}ms` : '-';
});

// Custom format for structured logging
morgan.token('json', (req: Request, res: Response) => {
  const logData = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.url,
    status: res.statusCode,
    contentLength: res.getHeader('content-length') || 0,
    responseTime: res.getHeader('X-Response-Time') || '-',
    userAgent: req.get('User-Agent') || '-',
    ip: req.ip || req.connection.remoteAddress,
    // Don't log sensitive headers like Authorization
    headers: {
      'content-type': req.get('Content-Type'),
      'anthropic-version': req.get('anthropic-version'),
    }
  };
  
  return JSON.stringify(logData);
});

export const requestLogger = morgan('json', {
  stream: {
    write: (message: string) => {
      // Parse the JSON and log it properly
      try {
        const logData = JSON.parse(message.trim());
        console.log('REQUEST:', logData);
      } catch {
        console.log('REQUEST:', message.trim());
      }
    }
  }
});