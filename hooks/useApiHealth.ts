// hooks/useApiHealth.ts
// Hook for checking and monitoring API health status

import { useState, useEffect, useCallback } from 'react';
import { checkApiHealth, getCachedHealthStatus, ApiHealthStatus } from '../services/bedrockService';

interface UseApiHealthOptions {
  checkInterval?: number; // How often to check (ms), default 30s
  checkOnMount?: boolean; // Whether to check immediately on mount
}

export function useApiHealth(options: UseApiHealthOptions = {}) {
  const { checkInterval = 30000, checkOnMount = true } = options;

  const [status, setStatus] = useState<ApiHealthStatus>(getCachedHealthStatus());
  const [isChecking, setIsChecking] = useState(false);

  const checkHealth = useCallback(async () => {
    setIsChecking(true);
    try {
      const healthStatus = await checkApiHealth();
      setStatus(healthStatus);
    } finally {
      setIsChecking(false);
    }
  }, []);

  // Check on mount
  useEffect(() => {
    if (checkOnMount) {
      checkHealth();
    }
  }, [checkOnMount, checkHealth]);

  // Periodic health checks
  useEffect(() => {
    if (checkInterval <= 0) return;

    const interval = setInterval(checkHealth, checkInterval);
    return () => clearInterval(interval);
  }, [checkInterval, checkHealth]);

  // Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => checkHealth();
    const handleOffline = () => {
      setStatus(prev => ({
        ...prev,
        isOnline: false,
        error: 'Network offline',
        mode: 'offline'
      }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [checkHealth]);

  return {
    status,
    isChecking,
    checkHealth,
    isOnline: status.isOnline,
    mode: status.mode,
    error: status.error
  };
}

export default useApiHealth;
