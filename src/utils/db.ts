import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Design } from '@/types';

interface DesignDB extends DBSchema {
  designs: {
    key: string;
    value: Design;
    indexes: { 'by-updated': number };
  };
}

const DB_NAME = 'frontend-design-playground';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<DesignDB>> | null = null;

function getDB(): Promise<IDBPDatabase<DesignDB>> {
  if (!dbPromise) {
    dbPromise = openDB<DesignDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore('designs', { keyPath: 'id' });
        store.createIndex('by-updated', 'updatedAt');
      },
    });
  }
  return dbPromise;
}

export async function saveDesignToDB(design: Design): Promise<void> {
  const db = await getDB();
  await db.put('designs', design);
}

export async function getDesignFromDB(id: string): Promise<Design | undefined> {
  const db = await getDB();
  return db.get('designs', id);
}

export async function getAllDesignsFromDB(): Promise<Design[]> {
  const db = await getDB();
  return db.getAllFromIndex('designs', 'by-updated');
}

export async function deleteDesignFromDB(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('designs', id);
}

// Fallback to localStorage if IndexedDB is not available
export function saveDesignToLocalStorage(design: Design): void {
  try {
    const designs = getDesignsFromLocalStorage();
    const index = designs.findIndex((d) => d.id === design.id);
    if (index >= 0) {
      designs[index] = design;
    } else {
      designs.push(design);
    }
    localStorage.setItem('designs', JSON.stringify(designs));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

export function getDesignsFromLocalStorage(): Design[] {
  try {
    const data = localStorage.getItem('designs');
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to read from localStorage:', error);
    return [];
  }
}

export function deleteDesignFromLocalStorage(id: string): void {
  try {
    const designs = getDesignsFromLocalStorage().filter((d) => d.id !== id);
    localStorage.setItem('designs', JSON.stringify(designs));
  } catch (error) {
    console.error('Failed to delete from localStorage:', error);
  }
}

// Check if IndexedDB is available
export function isIndexedDBAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

// Unified API that falls back to localStorage
export const db = {
  async save(design: Design): Promise<void> {
    if (isIndexedDBAvailable()) {
      try {
        await saveDesignToDB(design);
        return;
      } catch (error) {
        console.warn('IndexedDB save failed, falling back to localStorage:', error);
      }
    }
    saveDesignToLocalStorage(design);
  },

  async get(id: string): Promise<Design | undefined> {
    if (isIndexedDBAvailable()) {
      try {
        return await getDesignFromDB(id);
      } catch (error) {
        console.warn('IndexedDB get failed, falling back to localStorage:', error);
      }
    }
    return getDesignsFromLocalStorage().find((d) => d.id === id);
  },

  async getAll(): Promise<Design[]> {
    if (isIndexedDBAvailable()) {
      try {
        return await getAllDesignsFromDB();
      } catch (error) {
        console.warn('IndexedDB getAll failed, falling back to localStorage:', error);
      }
    }
    return getDesignsFromLocalStorage();
  },

  async delete(id: string): Promise<void> {
    if (isIndexedDBAvailable()) {
      try {
        await deleteDesignFromDB(id);
        return;
      } catch (error) {
        console.warn('IndexedDB delete failed, falling back to localStorage:', error);
      }
    }
    deleteDesignFromLocalStorage(id);
  },
};
