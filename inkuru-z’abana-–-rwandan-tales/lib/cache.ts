
const DB_NAME = 'ImageCacheDB';
const STORE_NAME = 'imageCache';
const DB_VERSION = 1;

let db: IDBDatabase | null = null;

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const tempDb = (event.target as IDBOpenDBRequest).result;
      if (!tempDb.objectStoreNames.contains(STORE_NAME)) {
        tempDb.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = (event) => {
      db = (event.target as IDBOpenDBRequest).result;
      resolve(db);
    };

    request.onerror = (event) => {
      console.error("IndexedDB error:", (event.target as IDBOpenDBRequest).error);
      reject("Error opening IndexedDB.");
    };
  });
};

export const saveImageToCache = async (key: string, imageData: string): Promise<void> => {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.put({ key, imageData });
    
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = (event) => {
          console.error("Transaction error on save:", (event.target as IDBTransaction).error);
          reject("Failed to save image to cache.");
      };
    });

  } catch (error) {
    console.error("Failed to save image to IndexedDB cache:", error);
    // Don't re-throw, as caching is non-critical
  }
};

export const getImageFromCache = async (key: string): Promise<string | null> => {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(key);

    return new Promise((resolve, reject) => {
      request.onsuccess = (event) => {
        const result = (event.target as IDBRequest).result;
        resolve(result ? result.imageData : null);
      };
      request.onerror = (event) => {
        console.error("Request error on get:", (event.target as IDBRequest).error);
        reject("Failed to get image from cache.");
      };
    });
  } catch (error) {
    console.error("Failed to get image from IndexedDB cache:", error);
    return null; // Return null if there's any issue
  }
};
