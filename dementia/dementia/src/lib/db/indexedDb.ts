// SmritiNER - Resilient Offline-First IndexedDB Store with Idempotent Sync Queue
// Standard: IndexedDB 3.0 compliant, works fully offline in all modern browsers.

export interface SyncQueueItem {
  id: string;
  table_name: string;
  operation: 'INSERT' | 'UPDATE' | 'DELETE';
  payload: any;
  idempotency_key: string;
  timestamp: string;
  attempts: number;
  status: 'pending' | 'in_flight' | 'synced' | 'failed';
}

const DB_NAME = 'smritiner_offline_db';
const DB_VERSION = 1;

export class LocalDbService {
  private static instance: LocalDbService;
  private dbPromise: Promise<IDBDatabase | null> | null = null;
  private memoryStores: Record<string, any[]> = {};

  private constructor() {
    this.initDb();
  }

  public static getInstance(): LocalDbService {
    if (!LocalDbService.instance) {
      LocalDbService.instance = new LocalDbService();
    }
    return LocalDbService.instance;
  }

  private initDb(): Promise<IDBDatabase | null> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        // Fallback for non-browser / test environments
        resolve(null);
        return;
      }

      try {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
          const db = (event.target as IDBOpenDBRequest).result;

          if (!db.objectStoreNames.contains('game_sessions')) {
            const sessStore = db.createObjectStore('game_sessions', { keyPath: 'id' });
            sessStore.createIndex('patient_user_id', 'patient_user_id', { unique: false });
          }

          if (!db.objectStoreNames.contains('game_events')) {
            const evStore = db.createObjectStore('game_events', { keyPath: 'id' });
            evStore.createIndex('session_id', 'session_id', { unique: false });
            evStore.createIndex('idempotency_key', 'event_idempotency_key', { unique: true });
          }

          if (!db.objectStoreNames.contains('sync_queue')) {
            const syncStore = db.createObjectStore('sync_queue', { keyPath: 'id' });
            syncStore.createIndex('status', 'status', { unique: false });
            syncStore.createIndex('idempotency_key', 'idempotency_key', { unique: true });
          }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });

    return this.dbPromise;
  }

  public async put<T extends { id?: string }>(storeName: string, item: T): Promise<void> {
    const db = await this.initDb();
    if (!db) {
      if (!this.memoryStores[storeName]) this.memoryStores[storeName] = [];
      const idx = this.memoryStores[storeName].findIndex(i => i.id === item.id);
      if (idx >= 0) this.memoryStores[storeName][idx] = item;
      else this.memoryStores[storeName].push(item);
      return;
    }

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = store.put(item);
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  public async getAll<T>(storeName: string): Promise<T[]> {
    const db = await this.initDb();
    if (!db) {
      return (this.memoryStores[storeName] || []) as T[];
    }

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve((req.result as T[]) || []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  }

  public async queueEvent(tableName: string, operation: 'INSERT' | 'UPDATE' | 'DELETE', payload: any, idempotencyKey: string): Promise<void> {
    const queueItem: SyncQueueItem = {
      id: 'sync-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8),
      table_name: tableName,
      operation,
      payload,
      idempotency_key: idempotencyKey,
      timestamp: new Date().toISOString(),
      attempts: 0,
      status: 'pending',
    };

    await this.put('sync_queue', queueItem);
  }

  public async getPendingSyncQueue(): Promise<SyncQueueItem[]> {
    const all = await this.getAll<SyncQueueItem>('sync_queue');
    return all.filter(item => item.status === 'pending');
  }

  public async markSynced(id: string): Promise<void> {
    const db = await this.initDb();
    if (!db) {
      if (this.memoryStores['sync_queue']) {
        this.memoryStores['sync_queue'] = this.memoryStores['sync_queue'].filter(i => i.id !== id);
      }
      return;
    }

    return new Promise((resolve) => {
      try {
        const tx = db.transaction('sync_queue', 'readwrite');
        const store = tx.objectStore('sync_queue');
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  public async clearSyncQueue(): Promise<void> {
    const db = await this.initDb();
    if (!db) {
      this.memoryStores['sync_queue'] = [];
      return;
    }

    return new Promise((resolve) => {
      try {
        const tx = db.transaction('sync_queue', 'readwrite');
        const store = tx.objectStore('sync_queue');
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
}

export const localDb = LocalDbService.getInstance();
