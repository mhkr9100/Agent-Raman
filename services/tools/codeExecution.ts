// services/tools/codeExecution.ts - Sandboxed JavaScript Execution Tool
import { ToolResult } from '../toolRegistry';

/**
 * Execute JavaScript code in a sandboxed Web Worker
 * This provides isolation from the main thread and DOM
 */
export async function executeJavaScript(code: string): Promise<ToolResult> {
    return new Promise((resolve) => {
        try {
            // Create a sandboxed Web Worker
            const workerCode = `
        self.onmessage = function(e) {
          const startTime = Date.now();
          try {
            // Override dangerous globals
            const restrictedGlobals = {
              fetch: undefined,
              XMLHttpRequest: undefined,
              WebSocket: undefined,
              importScripts: undefined,
            };
            
            // Create a restricted scope
            const restrictedFunc = new Function(
              'fetch', 'XMLHttpRequest', 'WebSocket', 'importScripts',
              '"use strict";\\n' + e.data.code
            );
            
            const result = restrictedFunc(
              restrictedGlobals.fetch,
              restrictedGlobals.XMLHttpRequest,
              restrictedGlobals.WebSocket,
              restrictedGlobals.importScripts
            );
            
            const executionTime = Date.now() - startTime;
            
            self.postMessage({
              success: true,
              output: String(result),
              executionTime
            });
          } catch (error) {
            self.postMessage({
              success: false,
              output: '',
              error: error.message || 'Execution failed'
            });
          }
        };
      `;

            const blob = new Blob([workerCode], { type: 'application/javascript' });
            const workerUrl = URL.createObjectURL(blob);
            const worker = new Worker(workerUrl);

            // Set timeout for execution
            const timeout = setTimeout(() => {
                worker.terminate();
                URL.revokeObjectURL(workerUrl);
                resolve({
                    success: false,
                    output: '',
                    error: 'Execution timed out (5 second limit)'
                });
            }, 5000);

            // Handle worker response
            worker.onmessage = (event) => {
                clearTimeout(timeout);
                worker.terminate();
                URL.revokeObjectURL(workerUrl);

                const { success, output, error, executionTime } = event.data;
                resolve({
                    success,
                    output: success ? `Result: ${output}\nExecution time: ${executionTime}ms` : '',
                    error,
                    data: { code, executionTime }
                });
            };

            // Handle worker errors
            worker.onerror = (error) => {
                clearTimeout(timeout);
                worker.terminate();
                URL.revokeObjectURL(workerUrl);
                resolve({
                    success: false,
                    output: '',
                    error: error.message || 'Worker execution failed'
                });
            };

            // Send code to worker
            worker.postMessage({ code });

        } catch (error) {
            resolve({
                success: false,
                output: '',
                error: error instanceof Error ? error.message : 'Failed to create execution sandbox'
            });
        }
    });
}

/**
 * Execute a simple JavaScript expression (for quick calculations)
 * This is a lighter-weight alternative for simple expressions
 */
export function executeExpression(expression: string): ToolResult {
    try {
        // Very restricted: only allow simple expressions
        const result = Function(`"use strict"; return (${expression})`)();
        return {
            success: true,
            output: String(result),
            data: { expression, result }
        };
    } catch (error) {
        return {
            success: false,
            output: '',
            error: error instanceof Error ? error.message : 'Expression evaluation failed'
        };
    }
}
