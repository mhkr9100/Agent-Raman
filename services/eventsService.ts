
import { fetchAuthSession } from 'aws-amplify/auth';

const EVENTS_ENDPOINT = (import.meta as any).env?.VITE_EVENTS_API_ENDPOINT || 'https://ndvoxvf87j.execute-api.us-east-2.amazonaws.com/prod/events';

export interface AppEvent {
  type: string;
  payload: any;
  userId?: string;
  timestamp?: number;
}

export async function logEvent(event: AppEvent) {
  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    // Attempt to get Amplify JWT Token
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    } catch (authErr) {
      // Passive failure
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
    console.error('Event Logging Failed:', error);
    return false;
  }
}
