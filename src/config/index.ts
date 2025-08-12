import dotenv from 'dotenv';
import { ProxyConfig } from '../types';

dotenv.config();

export const config: ProxyConfig = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  dataikuDssUrl: process.env.DATAIKU_DSS_URL || 'http://localhost:11200',
  dataikuDssApiKey: process.env.DATAIKU_DSS_API_KEY || '',
  dataikuProjectKey: process.env.DATAIKU_PROJECT_KEY || '',
  logLevel: process.env.LOG_LEVEL || 'info',
};

export function validateConfig(): void {
  const requiredFields = ['dataikuDssApiKey', 'dataikuProjectKey'] as const;
  
  for (const field of requiredFields) {
    if (!config[field]) {
      throw new Error(`Missing required configuration: ${field}`);
    }
  }
}