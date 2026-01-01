/**
 * Cloud Sync Hook
 * Manages synchronization between local IndexedDB and cloud DynamoDB
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { cloudStorageService } from '../services/cloudStorageService';
import logger from '../utils/logger';

export interface SyncStatus {
  isEnabled: boolean;
  isSyncing: boolean;
  lastSyncTime: number | null;
  error: string | null;
  stats: {
    agentsDownloaded: number;
    agentsUploaded: number;
    chatsDownloaded: number;
    messagesUploaded: number;
  } | null;
}

export interface UseCloudSyncReturn {
  syncStatus: SyncStatus;
  sync: () => Promise<void>;
  enableAutoSync: (interval?: number) => void;
  disableAutoSync: () => void;
  isOnline: boolean;
}

const DEFAULT_SYNC_INTERVAL = 5 * 60 * 1000; // 5 minutes

export function useCloudSync(): UseCloudSyncReturn {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    isEnabled: cloudStorageService.isConfigured(),
    isSyncing: false,
    lastSyncTime: null,
    error: null,
    stats: null,
  });

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const syncIntervalRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  // Track online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, []);

  const sync = useCallback(async () => {
    if (!cloudStorageService.isConfigured()) {
      logger.debug('Cloud sync not configured, skipping');
      return;
    }

    if (!isOnline) {
      logger.debug('Offline, skipping sync');
      return;
    }

    if (syncStatus.isSyncing) {
      logger.debug('Sync already in progress');
      return;
    }

    setSyncStatus(prev => ({ ...prev, isSyncing: true, error: null }));

    try {
      const result = await cloudStorageService.sync();

      if (!isMountedRef.current) return;

      if (result.success) {
        setSyncStatus(prev => ({
          ...prev,
          isSyncing: false,
          lastSyncTime: Date.now(),
          error: null,
          stats: {
            agentsDownloaded: result.agentsDownloaded,
            agentsUploaded: result.agentsUploaded,
            chatsDownloaded: result.chatsDownloaded,
            messagesUploaded: result.messagesUploaded,
          },
        }));

        if (result.conflicts.length > 0) {
          logger.info('Sync completed with conflicts', result.conflicts);
        }
      } else {
        setSyncStatus(prev => ({
          ...prev,
          isSyncing: false,
          error: result.error || 'Sync failed',
        }));
      }
    } catch (error) {
      if (!isMountedRef.current) return;

      const errorMessage = error instanceof Error ? error.message : 'Unknown sync error';
      logger.error('Sync error', error);
      setSyncStatus(prev => ({
        ...prev,
        isSyncing: false,
        error: errorMessage,
      }));
    }
  }, [isOnline, syncStatus.isSyncing]);

  const enableAutoSync = useCallback((interval: number = DEFAULT_SYNC_INTERVAL) => {
    if (syncIntervalRef.current) {
      clearInterval(syncIntervalRef.current);
    }

    // Initial sync
    sync();

    // Set up interval
    syncIntervalRef.current = window.setInterval(() => {
      sync();
    }, interval);

    logger.info(`Auto-sync enabled with ${interval / 1000}s interval`);
  }, [sync]);

  const disableAutoSync = useCallback(() => {
    if (syncIntervalRef.current) {
      clearInterval(syncIntervalRef.current);
      syncIntervalRef.current = null;
      logger.info('Auto-sync disabled');
    }
  }, []);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline && syncStatus.isEnabled && !syncStatus.isSyncing) {
      // Debounce to avoid rapid syncs
      const timeoutId = setTimeout(() => {
        sync();
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [isOnline, syncStatus.isEnabled, syncStatus.isSyncing, sync]);

  return {
    syncStatus,
    sync,
    enableAutoSync,
    disableAutoSync,
    isOnline,
  };
}

export default useCloudSync;
