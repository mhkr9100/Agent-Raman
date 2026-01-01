/**
 * Sync Status Indicator
 * Shows cloud sync status in the UI
 */

import React from 'react';
import { useSyncContext } from '../contexts/SyncContext';

interface SyncStatusIndicatorProps {
  showDetails?: boolean;
  className?: string;
}

export function SyncStatusIndicator({ showDetails = false, className = '' }: SyncStatusIndicatorProps) {
  const { syncStatus, syncNow, isOnline, formatLastSyncTime } = useSyncContext();

  if (!syncStatus.isEnabled) {
    return null; // Don't show indicator if cloud sync is not configured
  }

  const getStatusColor = () => {
    if (!isOnline) return 'text-yellow-500';
    if (syncStatus.error) return 'text-red-500';
    if (syncStatus.isSyncing) return 'text-blue-500';
    return 'text-green-500';
  };

  const getStatusIcon = () => {
    if (!isOnline) {
      return (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />
        </svg>
      );
    }
    if (syncStatus.error) {
      return (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }
    if (syncStatus.isSyncing) {
      return (
        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      );
    }
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
      </svg>
    );
  };

  const getStatusText = () => {
    if (!isOnline) return 'Offline';
    if (syncStatus.error) return 'Sync error';
    if (syncStatus.isSyncing) return 'Syncing...';
    return formatLastSyncTime();
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
        onClick={() => syncNow()}
        disabled={syncStatus.isSyncing || !isOnline}
        className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${getStatusColor()} hover:bg-white/5 disabled:opacity-50`}
        title={syncStatus.error || (isOnline ? 'Click to sync now' : 'Offline - sync paused')}
      >
        {getStatusIcon()}
        {showDetails && <span>{getStatusText()}</span>}
      </button>

      {showDetails && syncStatus.stats && (
        <span className="text-xs text-gray-500">
          {syncStatus.stats.agentsUploaded + syncStatus.stats.agentsDownloaded > 0 && (
            <span className="mr-2">
              {syncStatus.stats.agentsUploaded}↑ {syncStatus.stats.agentsDownloaded}↓ agents
            </span>
          )}
        </span>
      )}
    </div>
  );
}

export default SyncStatusIndicator;
