# Dataiku-Anthropic Proxy

A TypeScript proxy server that translates Dataiku DSS REST API requests to Anthropic API format, enabling Claude Code integration with Dataiku DSS.

## Overview

This proxy server acts as a bridge between Claude Code (which expects Anthropic API format) and Dataiku DSS (which provides LLM completion via the LLM Mesh REST API). It transforms requests and responses between the two formats seamlessly.

## Features

- ✅ Translates Anthropic API requests to Dataiku DSS LLM Mesh format
- ✅ Transforms responses back to Anthropic format
- ✅ Authentication passthrough
- ✅ Error handling and logging
- ✅ Health check endpoint
- ✅ List available LLMs endpoint
- ⚠️ Streaming not yet supported (Dataiku LLM Mesh limitation)

## Quick Start

### Prerequisites

- Node.js 18+ 
- TypeScript
- Access to a Dataiku DSS instance with LLM Mesh configured
- Dataiku DSS API key

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd dataiku-proxy-ts

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env
```

### Configuration

Edit `.env` file with your Dataiku DSS settings:

```bash
# Server Configuration
PORT=3000
NODE_ENV=development

# Dataiku DSS Configuration
DATAIKU_DSS_URL=http://your-dss-instance:11200
DATAIKU_DSS_API_KEY=your_dss_api_key
DATAIKU_PROJECT_KEY=your_project_key

# Logging
LOG_LEVEL=info
```

### Running the Server

```bash
# Development mode with hot reload
npm run dev

# Build and run production
npm run build
npm start
```

## API Endpoints

### Health Check
```
GET /health
```

### List Available LLMs
```
GET /v1/models
```

### Messages (Anthropic-compatible)
```
POST /v1/messages
```

**Headers:**
- `Authorization: Bearer <your-api-key>` or `x-api-key: <your-api-key>`
- `anthropic-version: 2023-06-01` (optional)
- `Content-Type: application/json`

**Request Format:**
```json
{
  "model": "your-llm-id",
  "max_tokens": 1024,
  "messages": [
    {"role": "user", "content": "Hello, world"}
  ],
  "temperature": 0.7,
  "stream": false
}
```

**Response Format:**
```json
{
  "id": "msg_123",
  "type": "message",
  "role": "assistant", 
  "content": [
    {"type": "text", "text": "Hello! How can I help you today?"}
  ],
  "model": "your-llm-id",
  "stop_reason": "end_turn",
  "usage": {
    "input_tokens": 10,
    "output_tokens": 20
  }
}
```

## How It Works

1. **Request Flow:**
   - Client sends Anthropic API format request
   - Proxy transforms to Dataiku DSS OpenAI-compatible format
   - Forwards to Dataiku DSS LLM Mesh endpoint
   - Receives OpenAI-style response
   - Transforms back to Anthropic format
   - Returns to client

2. **Authentication:**
   - Accepts API keys via `Authorization: Bearer` header or `x-api-key` header
   - Uses configured Dataiku DSS API key for backend requests

3. **Message Transformation:**
   - System messages are preserved
   - Complex content (images) is filtered to text-only for Dataiku compatibility
   - Response format is mapped between OpenAI and Anthropic structures

## Configuration with Claude Code

To use this proxy with Claude Code:

1. Start the proxy server
2. Configure Claude Code to use your proxy endpoint:
   ```bash
   export ANTHROPIC_API_URL=http://localhost:3000/v1
   export ANTHROPIC_API_KEY=your_api_key
   ```

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build TypeScript
npm run build

# Run linting
npm run lint

# Run tests
npm test
```

## Project Structure

```
src/
├── config/          # Configuration management
├── middleware/      # Express middleware (auth, logging)
├── routes/          # API route handlers
├── services/        # External service clients
├── transformers/    # Request/response transformers
├── types/           # TypeScript type definitions
└── index.ts         # Main server entry point
```

## Troubleshooting

### Common Issues

1. **"Missing required configuration" error**
   - Ensure all required environment variables are set in `.env`

2. **Dataiku API connection errors**
   - Verify `DATAIKU_DSS_URL` is accessible
   - Check `DATAIKU_DSS_API_KEY` permissions
   - Confirm `DATAIKU_PROJECT_KEY` exists and has LLM Mesh enabled

3. **Authentication errors**
   - Verify API key format in requests
   - Check proxy logs for authentication details

### Logging

The proxy provides structured JSON logging. Key log entries:
- Request/response transformations
- Dataiku DSS API calls
- Error details

Set `LOG_LEVEL=debug` for verbose logging.

## License

MIT