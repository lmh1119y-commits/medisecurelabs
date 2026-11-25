import * as readline from 'readline';
import { MCP_TOOLS, handleToolCall } from './tools.ts';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false,
});

// Stdio JSON-RPC 2.0 프로토콜 핸들러
rl.on('line', async (line) => {
  if (!line.trim()) return;

  try {
    const request = JSON.parse(line);
    const { id, method, params } = request;

    if (method === 'initialize') {
      const response = {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: {
            tools: {},
          },
          serverInfo: {
            name: 'medisecurelabs-mcp-server',
            version: '1.0.0',
          },
        },
      };
      process.stdout.write(JSON.stringify(response) + '\n');
      return;
    }

    if (method === 'tools/list') {
      const response = {
        jsonrpc: '2.0',
        id,
        result: {
          tools: MCP_TOOLS,
        },
      };
      process.stdout.write(JSON.stringify(response) + '\n');
      return;
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};

      try {
        const result = await handleToolCall(toolName, toolArgs);
        const response = {
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(result, null, 2),
              },
            ],
          },
        };
        process.stdout.write(JSON.stringify(response) + '\n');
      } catch (err: any) {
        const response = {
          jsonrpc: '2.0',
          id,
          error: {
            code: -32603,
            message: err.message,
          },
        };
        process.stdout.write(JSON.stringify(response) + '\n');
      }
      return;
    }

    // Default response for unhandled notifications
    if (id !== undefined) {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: 'Method not found' },
        }) + '\n'
      );
    }
  } catch (err) {
    // JSON parse error
  }
});
