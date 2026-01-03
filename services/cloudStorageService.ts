/**
 * Cloud Storage Service
 * Handles synchronization between local IndexedDB and cloud DynamoDB
 */

import { fetchAuthSession } from 'aws-amplify/auth';
import { Agent, Message } from '../types';
import { dbService, STORES_ENUM } from './db';
import logger from '../utils/logger';

// API Configuration
const getApiEndpoint = (): string => {
  const endpoint = (import.meta as any).env?.VITE_API_ENDPOINT;
  if (!endpoint) {
    logger.warn('VITE_API_ENDPOINT not configured - cloud sync disabled');
    return '';
  }
  return endpoint;
};

// Sync metadata stored in IndexedDB
interface SyncMetadata {
  lastSyncTimestamp: number;
  pendingChanges: PendingChange[];
}

interface PendingChange {
  type: 'create' | 'update' | 'delete';
  entity: 'agent' | 'chat' | 'message';
  id: string;
  data?: any;
  timestamp: number;
}

interface SyncResult {
  success: boolean;
  agentsDownloaded: number;
  agentsUploaded: number;
  chatsDownloaded: number;
  messagesUploaded: number;
  conflicts: Array<{ type: string; id: string; resolution: string }>;
  error?: string;
}

class CloudStorageService {
  private apiEndpoint: string;
  private syncInProgress: boolean = false;

  constructor() {
    this.apiEndpoint = getApiEndpoint();
  }

  private async getAuthToken(): Promise<string | null> {
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      return token || null;
    } catch (error) {
      logger.warn('Failed to get auth token', error);
      return null;
    }
  }

  private async apiRequest<T>(
    path: string,
    options: {
      method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
      body?: any;
    } = {}
  ): Promise<T> {
    if (!this.apiEndpoint) {
      throw new Error('API endpoint not configured');
    }

    const token = await this.getAuthToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const { method = 'GET', body } = options;

    const response = await fetch(`${this.apiEndpoint}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API error: ${response.status}`);
    }

    return response.json();
  }

  isConfigured(): boolean {
    return !!this.apiEndpoint;
  }

  // ============================================
  // Agents API
  // ============================================

  async getCloudAgents(): Promise<Agent[]> {
    const response = await this.apiRequest<{ agents: Agent[] }>('/api/agents');
    return response.agents;
  }

  async createCloudAgent(agent: Agent): Promise<Agent> {
    const response = await this.apiRequest<{ agent: Agent }>('/api/agents', {
      method: 'POST',
      body: agent,
    });
    return response.agent;
  }

  async updateCloudAgent(agentId: string, updates: Partial<Agent>): Promise<Agent> {
    const response = await this.apiRequest<{ agent: Agent }>(`/api/agents/${agentId}`, {
      method: 'PUT',
      body: updates,
    });
    return response.agent;
  }

  async deleteCloudAgent(agentId: string): Promise<void> {
    await this.apiRequest(`/api/agents/${agentId}`, { method: 'DELETE' });
  }

  // ============================================
  // Chats API
  // ============================================

  async getCloudChats(): Promise<Array<{ chatId: string; updatedAt: number; lastMessage?: string }>> {
    const response = await this.apiRequest<{ chats: any[] }>('/api/chats');
    return response.chats;
  }

  async getCloudMessages(chatId: string): Promise<Message[]> {
    const response = await this.apiRequest<{ messages: Message[] }>(
      `/api/chats/${chatId}/messages`
    );
    return response.messages;
  }

  async sendCloudMessage(chatId: string, message: {
    content: string;
    role: 'user' | 'assistant';
    agentId?: string;
    agentName?: string;
    type?: string;
  }): Promise<Message> {
    const response = await this.apiRequest<{ message: Message }>(
      `/api/chats/${chatId}/messages`,
      { method: 'POST', body: message }
    );
    return response.message;
  }

  async deleteCloudChat(chatId: string): Promise<void> {
    await this.apiRequest(`/api/chats/${chatId}`, { method: 'DELETE' });
  }

  // ============================================
  // Sync Operations
  // ============================================

  private async getSyncMetadata(): Promise<SyncMetadata> {
    try {
      const metadata = await dbService.get<SyncMetadata>('user', 'syncMetadata');
      return metadata || { lastSyncTimestamp: 0, pendingChanges: [] };
    } catch {
      return { lastSyncTimestamp: 0, pendingChanges: [] };
    }
  }

  private async saveSyncMetadata(metadata: SyncMetadata): Promise<void> {
    await dbService.put('user', metadata, 'syncMetadata');
  }

  async trackChange(change: Omit<PendingChange, 'timestamp'>): Promise<void> {
    const metadata = await this.getSyncMetadata();
    metadata.pendingChanges.push({
      ...change,
      timestamp: Date.now(),
    });
    await this.saveSyncMetadata(metadata);
  }

  async sync(): Promise<SyncResult> {
    if (!this.isConfigured()) {
      return {
        success: false,
        agentsDownloaded: 0,
        agentsUploaded: 0,
        chatsDownloaded: 0,
        messagesUploaded: 0,
        conflicts: [],
        error: 'Cloud sync not configured',
      };
    }

    if (this.syncInProgress) {
      return {
        success: false,
        agentsDownloaded: 0,
        agentsUploaded: 0,
        chatsDownloaded: 0,
        messagesUploaded: 0,
        conflicts: [],
        error: 'Sync already in progress',
      };
    }

    this.syncInProgress = true;

    try {
      const metadata = await this.getSyncMetadata();

      // Get local data
      const localAgents = await dbService.getAll<Agent>(STORES_ENUM.AGENTS);
      const localChats = await dbService.get<Record<string, Message[]>>(STORES_ENUM.CHATS, 'all') || {};

      // Prepare sync payload
      const syncPayload = {
        lastSyncTimestamp: metadata.lastSyncTimestamp,
        agents: localAgents.filter(a => (a.createdAt || 0) > metadata.lastSyncTimestamp),
        chats: Object.entries(localChats).reduce((acc, [chatId, messages]) => {
          const recentMessages = messages.filter(m => m.timestamp > metadata.lastSyncTimestamp);
          if (recentMessages.length > 0) {
            acc[chatId] = recentMessages;
          }
          return acc;
        }, {} as Record<string, Message[]>),
        deletedAgents: metadata.pendingChanges
          .filter(c => c.type === 'delete' && c.entity === 'agent')
          .map(c => c.id),
        deletedChats: metadata.pendingChanges
          .filter(c => c.type === 'delete' && c.entity === 'chat')
          .map(c => c.id),
      };

      // Call sync API
      const response = await this.apiRequest<{
        success: boolean;
        agents: Agent[];
        chats: Record<string, Message[]>;
        syncTimestamp: number;
        stats: {
          agentsUploaded: number;
          agentsDownloaded: number;
          chatsUploaded: number;
          messagesUploaded: number;
          conflicts: Array<{ type: string; id: string; resolution: string }>;
        };
      }>('/api/sync', {
        method: 'POST',
        body: syncPayload,
      });

      // Apply cloud agents to local
      for (const cloudAgent of response.agents) {
        const localAgent = localAgents.find(a => a.id === cloudAgent.id);
        if (!localAgent || (cloudAgent.createdAt || 0) > (localAgent.createdAt || 0)) {
          await dbService.put(STORES_ENUM.AGENTS, cloudAgent);
        }
      }

      // Apply cloud chats to local
      for (const [chatId, messages] of Object.entries(response.chats)) {
        const existingMessages = localChats[chatId] || [];
        const mergedMessages = this.mergeMessages(existingMessages, messages);
        localChats[chatId] = mergedMessages;
      }
      await dbService.put(STORES_ENUM.CHATS, localChats, 'all');

      // Update sync metadata
      await this.saveSyncMetadata({
        lastSyncTimestamp: response.syncTimestamp,
        pendingChanges: [],
      });

      logger.info('Sync completed successfully', response.stats);

      return {
        success: true,
        agentsDownloaded: response.stats.agentsDownloaded,
        agentsUploaded: response.stats.agentsUploaded,
        chatsDownloaded: Object.keys(response.chats).length,
        messagesUploaded: response.stats.messagesUploaded,
        conflicts: response.stats.conflicts,
      };
    } catch (error) {
      logger.error('Sync failed', error);
      return {
        success: false,
        agentsDownloaded: 0,
        agentsUploaded: 0,
        chatsDownloaded: 0,
        messagesUploaded: 0,
        conflicts: [],
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    } finally {
      this.syncInProgress = false;
    }
  }

  private mergeMessages(local: Message[], cloud: Message[]): Message[] {
    const messageMap = new Map<string, Message>();

    // Add local messages
    for (const msg of local) {
      messageMap.set(msg.id, msg);
    }

    // Merge cloud messages (cloud wins for conflicts)
    for (const msg of cloud) {
      const existing = messageMap.get(msg.id);
      if (!existing || msg.timestamp > existing.timestamp) {
        messageMap.set(msg.id, msg);
      }
    }

    // Sort by timestamp
    return Array.from(messageMap.values()).sort((a, b) => a.timestamp - b.timestamp);
  }

  // ============================================
  // GDPR / Privacy
  // ============================================

  async getPrivacyInfo(): Promise<{
    userId: string;
    dataStored: {
      hasProfile: boolean;
      agentCount: number;
      chatCount: number;
      messageCount: number;
    };
    dataCategories: Array<{
      category: string;
      description: string;
      retention: string;
    }>;
  }> {
    return this.apiRequest('/api/user/privacy');
  }

  async exportUserData(): Promise<Blob> {
    if (!this.apiEndpoint) {
      throw new Error('API endpoint not configured');
    }

    const token = await this.getAuthToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${this.apiEndpoint}/api/user/export`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to export data');
    }

    return response.blob();
  }

  async deleteAccount(confirmDelete: boolean): Promise<void> {
    if (!confirmDelete) {
      throw new Error('Must confirm deletion');
    }

    await this.apiRequest('/api/user', {
      method: 'DELETE',
      body: { confirmDelete: true },
    });

    // Clear local data
    await dbService.delete(STORES_ENUM.USER, 'profile');
    await dbService.delete(STORES_ENUM.USER, 'syncMetadata');
  }

  // ============================================
  // Feedback
  // ============================================

  async submitFeedback(feedback: string, category?: string, rating?: number): Promise<{ success: boolean; feedbackId: string }> {
    const response = await this.apiRequest<{ success: boolean; message: string; feedbackId: string }>('/api/feedback', {
      method: 'POST',
      body: {
        feedback,
        category: category || 'general',
        rating,
      },
    });
    return response;
  }
}

export const cloudStorageService = new CloudStorageService();
export default cloudStorageService;
