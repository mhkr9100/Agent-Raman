
// Simple Promise-based wrapper for IndexedDB to secure data storage
const DB_NAME = 'scatter_ai_db';
const DB_VERSION = 6; // Incremented for PRISM_MESSAGES schema fix
const STORES = {
    AGENTS: 'agents',
    GROUPS: 'groups',
    CHATS: 'chats',
    USER: 'user',
    TASKS: 'tasks',
    INTERVALS: 'intervals',
    GLOBAL_TASKS: 'global_tasks',
    PRISM_MESSAGES: 'prism_messages' // New store for Prism chat
};

const openDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;

            // HARD RESET: Delete all existing stores to ensure fresh DB
            // This fulfills the user's request to "Remove previous tables and create a fresh DB"
            if (event.oldVersion < 6) {
                const storeNames = Array.from(db.objectStoreNames);
                storeNames.forEach(name => {
                    db.deleteObjectStore(name);
                });

                // Re-create all stores fresh
                db.createObjectStore(STORES.AGENTS, { keyPath: 'id' });
                db.createObjectStore(STORES.GROUPS, { keyPath: 'id' });
                db.createObjectStore(STORES.CHATS); // Out-of-line keys
                db.createObjectStore(STORES.USER);  // Out-of-line keys
                db.createObjectStore(STORES.TASKS, { keyPath: 'id' });
                db.createObjectStore(STORES.INTERVALS, { keyPath: 'id' });
                db.createObjectStore(STORES.GLOBAL_TASKS, { keyPath: 'id' });
                db.createObjectStore(STORES.PRISM_MESSAGES); // Out-of-line keys (fixed)
            }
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
