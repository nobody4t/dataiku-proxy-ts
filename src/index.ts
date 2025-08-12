import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bodyParser from 'body-parser';
import { config, validateConfig } from './config';
import { authMiddleware } from './middleware/auth';
import { requestLogger } from './middleware/logger';
import messagesRouter from './routes/messages';

async function startServer() {
  try {
    // Validate configuration
    validateConfig();
    
    const app = express();
    
    // Security middleware
    app.use(helmet());
    app.use(cors());
    
    // Request parsing
    app.use(bodyParser.json({ limit: '10mb' }));
    app.use(bodyParser.urlencoded({ extended: true }));
    
    // Logging middleware
    app.use(requestLogger);
    
    // Health check endpoint
    app.get('/health', (req, res) => {
      res.json({ 
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      });
    });
    
    // API routes with authentication
    app.use('/v1', authMiddleware, messagesRouter);
    
    // 404 handler
    app.use('*', (req, res) => {
      res.status(404).json({
        error: {
          type: 'not_found_error',
          message: `Route ${req.method} ${req.originalUrl} not found`
        }
      });
    });
    
    // Global error handler
    app.use((error: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
      console.error('Unhandled error:', error);
      res.status(500).json({
        error: {
          type: 'internal_server_error',
          message: config.nodeEnv === 'development' ? error.message : 'Internal server error'
        }
      });
    });
    
    // Start server
    const server = app.listen(config.port, () => {
      console.log(`🚀 Dataiku-Anthropic Proxy Server running on port ${config.port}`);
      console.log(`🔗 Dataiku DSS URL: ${config.dataikuDssUrl}`);
      console.log(`📋 Project Key: ${config.dataikuProjectKey}`);
      console.log(`🌍 Environment: ${config.nodeEnv}`);
      console.log('📡 Available endpoints:');
      console.log('  GET  /health');
      console.log('  POST /v1/messages');
      console.log('  GET  /v1/models');
    });
    
    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM received, shutting down gracefully...');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });
    
    process.on('SIGINT', () => {
      console.log('SIGINT received, shutting down gracefully...');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();