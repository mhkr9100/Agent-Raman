import { getAuthToken } from '../auth/supabase';

const EVENTS_ENDPOINT = 'https://ndvoxvf87j.execute-api.us-east-2.amazonaws.com/prod/events';

export interface AppEvent {
  type: string;
  payload: any;
  userId?: string;
  timestamp?: number;
}

export async function logEvent(event: AppEvent) {
  try {
    const token = await getAuthToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(EVENTS_ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        ...event,
        timestamp: event.timestamp || Date.now()
      })
    });

    return response.ok;
  } catch (error) {
    console.error('Failed to log event:', error);
    return false;
  }
}