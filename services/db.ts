
// Simple Promise-based wrapper for IndexedDB to secure data storage
const DB_NAME = 'scatter_ai_db';
const DB_VERSION = 4; // Incremented for GlobalTasks schema
const STORES = {
    AGENTS: 'agents',
    GROUPS: 'groups',
    CHATS: 'chats',
    USER: 'user',
    TASKS: 'tasks',
    INTERVALS: 'intervals',
    GLOBAL_TASKS: 'global_tasks'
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
            if (db.objectStoreNames.contains(STORES.USER) && event.oldVersion < 2) {
                db.deleteObjectStore(STORES.USER);
            }
            if (!db.objectStoreNames.contains(STORES.USER)) {
                db.createObjectStore(STORES.USER);
            }

            // Tasks Store (Inline Keys: id) - New in v3
            if (!db.objectStoreNames.contains(STORES.TASKS)) {
                db.createObjectStore(STORES.TASKS, { keyPath: 'id' });
            }

            // Intervals Store (Inline Keys: id) - New in v3
            if (!db.objectStoreNames.contains(STORES.INTERVALS)) {
                db.createObjectStore(STORES.INTERVALS, { keyPath: 'id' });
            }

            // Global Tasks Store (Inline Keys: id) - New in v4
            if (!db.objectStoreNames.contains(STORES.GLOBAL_TASKS)) {
                db.createObjectStore(STORES.GLOBAL_TASKS, { keyPath: 'id' });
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
