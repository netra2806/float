import type { Project } from '../types/project'

/**
 * IndexedDB persistence for projects. IndexedDB is chosen over localStorage
 * because project records embed image data URLs, which quickly exceed the
 * ~5MB localStorage budget. Each project is stored as its own record keyed by
 * id, so the store scales as the collection grows.
 */

const DB_NAME = 'float-projects'
const DB_VERSION = 1
const STORE = 'projects'

let databasePromise: Promise<IDBDatabase> | null = null

function openDatabase(): Promise<IDBDatabase> {
  if (databasePromise) return databasePromise

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(request.error ?? new Error('IndexedDB is unavailable'))
  })

  return databasePromise
}

function runRequest<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(STORE, mode)
        const request = run(transaction.objectStore(STORE))
        request.onsuccess = () => resolve(request.result)
        request.onerror = () =>
          reject(request.error ?? new Error('IndexedDB request failed'))
      }),
  )
}

export function loadProjects(): Promise<Project[]> {
  return runRequest<Project[]>('readonly', (store) => store.getAll())
}

export function saveProject(project: Project): Promise<IDBValidKey> {
  return runRequest<IDBValidKey>('readwrite', (store) => store.put(project))
}

export function deleteProject(id: string): Promise<undefined> {
  return runRequest<undefined>('readwrite', (store) => store.delete(id))
}

/** Atomically replaces the whole collection — used to seed first-run data. */
export function replaceProjects(projects: Project[]): Promise<void> {
  return openDatabase().then(
    (db) =>
      new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(STORE, 'readwrite')
        const store = transaction.objectStore(STORE)
        store.clear()
        for (const project of projects) {
          store.put(project)
        }
        transaction.oncomplete = () => resolve()
        transaction.onerror = () =>
          reject(transaction.error ?? new Error('IndexedDB write failed'))
      }),
  )
}
