
// Simple Promise-based wrapper for IndexedDB to secure data storage
const DB_NAME = 'scatter_ai_db';
const DB_VERSION = 2; // Incremented to fix Schema
const STORES = {
    AGENTS: 'agents',
    GROUPS: 'groups',
    CHATS: 'chats',
    USER: 'user'
};

const openDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        
        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            
            // Agents Store (Inline Keys: id)
            if (!db.objectStoreNames.contains(STORES.AGENTS)) {
                db.createObjectStore(STORES.AGENTS, { keyPath: 'id' });
            }

            // Groups Store (Inline Keys: id)
            if (!db.objectStoreNames.contains(STORES.GROUPS)) {
                db.createObjectStore(STORES.GROUPS, { keyPath: 'id' });
            }

            // Chats Store (Out-of-line Keys)
            if (!db.objectStoreNames.contains(STORES.CHATS)) {
                db.createObjectStore(STORES.CHATS);
            }

            // User Store (Out-of-line Keys)
            // Fix: Previously created with keyPath 'id' which caused errors when saving with a key 'profile'.
            if (db.objectStoreNames.contains(STORES.USER)) {
                // If existing store has keyPath (detected by checking transaction or just blindly recreating for this fix)
                // We delete and recreate to ensure it accepts out-of-line keys.
                db.deleteObjectStore(STORES.USER);
            }
            db.createObjectStore(STORES.USER);
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const dbService = {
    async getAll<T>(storeName: string): Promise<T[]> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    async get<T>(storeName: string, key: string): Promise<T | undefined> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(key);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    async put(storeName: string, value: any, key?: string): Promise<void> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            // Handle both inline (no key param) and out-of-line (key param) keys
            const request = key ? store.put(value, key) : store.put(value);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },

    async delete(storeName: string, key: string): Promise<void> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(key);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
};

export const STORES_ENUM = STORES;
