import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SyncProvider } from './contexts/SyncContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <SyncProvider autoSyncEnabled={true} autoSyncInterval={5 * 60 * 1000}>
        <App />
      </SyncProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
