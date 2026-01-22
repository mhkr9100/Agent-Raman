/**
 * AWS Free Tier Services Integration
 *
 * Services used:
 * - S3: File storage (5 GB free)
 * - SQS: Message queue (1M requests free)
 * - SNS: Notifications (1M publishes free)
 * - EventBridge: Scheduled events (free)
 * - Step Functions: Workflow orchestration (4K transitions free)
 * - CloudWatch: Logging (5 GB free)
 * - Secrets Manager: API keys (first 30 days free, then use Parameter Store)
 * - X-Ray: Tracing (100K traces free) - disabled for cost savings
 */

import { fetchAuthSession } from 'aws-amplify/auth';

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT || '';
const AWS_REGION = import.meta.env.VITE_AWS_REGION || 'us-east-1';

// Helper to get auth headers
const getAuthHeaders = async (): Promise<HeadersInit> => {
  try {
    const session = await fetchAuthSession();
    const token = session.tokens?.idToken?.toString();
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  } catch {
    return { 'Content-Type': 'application/json' };
  }
};

// ============================================
// S3 Service - File Storage (5 GB Free)
// ============================================

export interface S3UploadResult {
  success: boolean;
  key?: string;
  url?: string;
  error?: string;
}

export interface S3FileMetadata {
  key: string;
  size: number;
  lastModified: number;
  contentType: string;
}

export const s3Service = {
  /**
   * Upload a file to S3 (via API Gateway + Lambda)
   * Used for: Chat exports, task outputs, media files
   */
  async uploadFile(
    file: File | Blob,
    folder: 'exports' | 'media' | 'tasks' | 'intervals',
    filename?: string
  ): Promise<S3UploadResult> {
    try {
      const headers = await getAuthHeaders();
      const formData = new FormData();
      formData.append('file', file, filename || 'upload');
      formData.append('folder', folder);

      const response = await fetch(`${API_ENDPOINT}/api/storage/upload`, {
        method: 'POST',
        headers: { Authorization: (headers as Record<string, string>).Authorization },
        body: formData,
      });

      const data = await response.json();
      return data;
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  /**
   * Get a pre-signed URL for downloading a file
   */
  async getDownloadUrl(key: string): Promise<string | null> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(
        `${API_ENDPOINT}/api/storage/download?key=${encodeURIComponent(key)}`,
        { headers }
      );
      const data = await response.json();
      return data.url || null;
    } catch {
      return null;
    }
  },

  /**
   * List files in a folder
   */
  async listFiles(folder: string): Promise<S3FileMetadata[]> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(
        `${API_ENDPOINT}/api/storage/list?folder=${encodeURIComponent(folder)}`,
        { headers }
      );
      const data = await response.json();
      return data.files || [];
    } catch {
      return [];
    }
  },

  /**
   * Delete a file
   */
  async deleteFile(key: string): Promise<boolean> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_ENDPOINT}/api/storage/delete`, {
        method: 'DELETE',
        headers,
        body: JSON.stringify({ key }),
      });
      const data = await response.json();
      return data.success;
    } catch {
      return false;
    }
  },
};

// ============================================
// SQS Service - Task Queue (1M requests Free)
// ============================================

export interface QueuedTask {
  taskId: string;
  type: 'agent_task' | 'scheduled_job' | 'export_job';
  payload: Record<string, unknown>;
  scheduledFor?: number;
  priority?: 'low' | 'normal' | 'high';
}

export const sqsService = {
  /**
   * Queue a task for async processing
   * Used for: Background agent tasks, scheduled jobs, exports
   */
  async queueTask(task: Omit<QueuedTask, 'taskId'>): Promise<{ taskId: string } | null> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_ENDPOINT}/api/queue/send`, {
        method: 'POST',
        headers,
        body: JSON.stringify(task),
      });
      const data = await response.json();
      return data.success ? { taskId: data.taskId } : null;
    } catch {
      return null;
    }
  },

  /**
   * Check task status
   */
  async getTaskStatus(taskId: string): Promise<{ status: string; result?: unknown } | null> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(
        `${API_ENDPOINT}/api/queue/status/${taskId}`,
        { headers }
      );
      const data = await response.json();
      return data;
    } catch {
      return null;
    }
  },
};

// ============================================
// EventBridge Service - Scheduled Events (Free)
// ============================================

export interface ScheduledEvent {
  name: string;
  description?: string;
  schedule: string; // cron or rate expression
  target: {
    type: 'task' | 'agent' | 'group';
    id: string;
    payload?: Record<string, unknown>;
  };
  enabled: boolean;
}

export const eventBridgeService = {
  /**
   * Create a scheduled event
   * Used for: Recurring tasks (daily reports, weekly summaries)
   *
   * Schedule examples:
   * - "rate(1 day)" - Every day
   * - "rate(1 hour)" - Every hour
   * - "cron(0 9 * * ? *)" - Every day at 9 AM UTC
   * - "cron(0 9 ? * MON *)" - Every Monday at 9 AM UTC
   */
  async createSchedule(event: ScheduledEvent): Promise<{ ruleArn: string } | null> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_ENDPOINT}/api/schedules`, {
        method: 'POST',
        headers,
        body: JSON.stringify(event),
      });
      const data = await response.json();
      return data.success ? { ruleArn: data.ruleArn } : null;
    } catch {
      return null;
    }
  },

  /**
   * List user's scheduled events
   */
  async listSchedules(): Promise<ScheduledEvent[]> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_ENDPOINT}/api/schedules`, { headers });
      const data = await response.json();
      return data.schedules || [];
    } catch {
      return [];
    }
  },

  /**
   * Delete a scheduled event
   */
  async deleteSchedule(name: string): Promise<boolean> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_ENDPOINT}/api/schedules/${name}`, {
        method: 'DELETE',
        headers,
      });
      const data = await response.json();
      return data.success;
    } catch {
      return false;
    }
  },

  /**
   * Toggle schedule enabled/disabled
   */
  async toggleSchedule(name: string, enabled: boolean): Promise<boolean> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_ENDPOINT}/api/schedules/${name}/toggle`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ enabled }),
      });
      const data = await response.json();
      return data.success;
    } catch {
      return false;
    }
  },
};

// ============================================
// SNS Service - Notifications (1M Free)
// ============================================

export const snsService = {
  /**
   * Subscribe to task notifications (email/SMS)
   */
  async subscribe(
    endpoint: string,
    protocol: 'email' | 'sms' | 'https'
  ): Promise<{ subscriptionArn: string } | null> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_ENDPOINT}/api/notifications/subscribe`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ endpoint, protocol }),
      });
      const data = await response.json();
      return data.success ? { subscriptionArn: data.subscriptionArn } : null;
    } catch {
      return null;
    }
  },

  /**
   * Unsubscribe from notifications
   */
  async unsubscribe(subscriptionArn: string): Promise<boolean> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_ENDPOINT}/api/notifications/unsubscribe`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ subscriptionArn }),
      });
      const data = await response.json();
      return data.success;
    } catch {
      return false;
    }
  },
};

// ============================================
// Step Functions - Workflow Orchestration (4K Free)
// ============================================

export interface WorkflowExecution {
  executionArn: string;
  status: 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'TIMED_OUT' | 'ABORTED';
  startDate: number;
  stopDate?: number;
  output?: unknown;
}

export const stepFunctionsService = {
  /**
   * Start a multi-agent workflow
   * Used for: Complex tasks requiring multiple agents in sequence
   *
   * Example workflow: Research → Copywrite → Design
   */
  async startWorkflow(
    workflowType: 'content_pipeline' | 'research_deep_dive' | 'custom',
    input: {
      prompt: string;
      agents: string[];
      config?: Record<string, unknown>;
    }
  ): Promise<{ executionArn: string } | null> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_ENDPOINT}/api/workflows/start`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ workflowType, input }),
      });
      const data = await response.json();
      return data.success ? { executionArn: data.executionArn } : null;
    } catch {
      return null;
    }
  },

  /**
   * Get workflow execution status
   */
  async getExecutionStatus(executionArn: string): Promise<WorkflowExecution | null> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(
        `${API_ENDPOINT}/api/workflows/status?arn=${encodeURIComponent(executionArn)}`,
        { headers }
      );
      const data = await response.json();
      return data;
    } catch {
      return null;
    }
  },

  /**
   * List recent workflow executions
   */
  async listExecutions(): Promise<WorkflowExecution[]> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_ENDPOINT}/api/workflows`, { headers });
      const data = await response.json();
      return data.executions || [];
    } catch {
      return [];
    }
  },

  /**
   * Stop a running workflow
   */
  async stopWorkflow(executionArn: string): Promise<boolean> {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_ENDPOINT}/api/workflows/stop`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ executionArn }),
      });
      const data = await response.json();
      return data.success;
    } catch {
      return false;
    }
  },
};

// ============================================
// CloudWatch Logs - Logging (5 GB Free)
// ============================================

export const cloudWatchService = {
  /**
   * Log a custom event (for analytics/debugging)
   */
  async logEvent(
    eventType: string,
    data: Record<string, unknown>
  ): Promise<void> {
    try {
      const headers = await getAuthHeaders();
      await fetch(`${API_ENDPOINT}/api/logs`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          eventType,
          data,
          timestamp: Date.now(),
        }),
      });
    } catch {
      // Silent fail for logging
    }
  },
};

// ============================================
// Export all services
// ============================================

export const awsServices = {
  s3: s3Service,
  sqs: sqsService,
  eventBridge: eventBridgeService,
  sns: snsService,
  stepFunctions: stepFunctionsService,
  cloudWatch: cloudWatchService,
};

export default awsServices;
