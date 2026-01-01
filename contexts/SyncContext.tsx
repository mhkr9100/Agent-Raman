/**
 * Sync Context
 * Provides global access to cloud sync status and controls
 */

import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useCloudSync, SyncStatus, UseCloudSyncReturn } from '../hooks/useCloudSync';

interface SyncContextValue extends UseCloudSyncReturn {
  // Convenience methods
  syncNow: () => Promise<void>;
  formatLastSyncTime: () => string;
}

const SyncContext = createContext<SyncContextValue | null>(null);

interface SyncProviderProps {
  children: ReactNode;
  autoSyncEnabled?: boolean;
  autoSyncInterval?: number;
}

export function SyncProvider({
  children,
  autoSyncEnabled = true,
  autoSyncInterval = 5 * 60 * 1000, // 5 minutes
}: SyncProviderProps) {
  const cloudSync = useCloudSync();

  // Enable auto-sync if configured
  useEffect(() => {
    if (autoSyncEnabled && cloudSync.syncStatus.isEnabled) {
      cloudSync.enableAutoSync(autoSyncInterval);
      return () => cloudSync.disableAutoSync();
    }
  }, [autoSyncEnabled, autoSyncInterval, cloudSync.syncStatus.isEnabled]);

  const syncNow = async () => {
    await cloudSync.sync();
  };

  const formatLastSyncTime = (): string => {
    if (!cloudSync.syncStatus.lastSyncTime) {
      return 'Never';
    }

    const diff = Date.now() - cloudSync.syncStatus.lastSyncTime;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return new Date(cloudSync.syncStatus.lastSyncTime).toLocaleDateString();
  };

  const value: SyncContextValue = {
    ...cloudSync,
    syncNow,
    formatLastSyncTime,
  };

  return (
    <SyncContext.Provider value={value}>
      {children}
    </SyncContext.Provider>
  );
}

export function useSyncContext(): SyncContextValue {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSyncContext must be used within a SyncProvider');
  }
  return context;
}

export function useSyncStatus(): SyncStatus {
  const { syncStatus } = useSyncContext();
  return syncStatus;
}

export default SyncContext;
