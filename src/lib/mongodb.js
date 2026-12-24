import { MongoClient } from "mongodb";

const globalForMongo = globalThis;

function getMongoUri() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI environment variable is missing in the Next.js runtime."
    );
  }
  return uri;
}

function resolveDatabaseName(uri) {
  if (process.env.MONGODB_DATABASE?.trim()) {
    return process.env.MONGODB_DATABASE.trim();
  }

  try {
    const parsed = new URL(uri);
    const dbFromPath = parsed.pathname.replace(/^\//, "").split("?")[0].trim();
    if (dbFromPath) return dbFromPath;
  } catch {
    // Fallback below if URI parsing fails for any non-standard format
  }

  return "PizzaHub";
}

function createMongoClient(uri) {
  return new MongoClient(uri, {
    maxPoolSize: 10,
    minPoolSize: 0,
    maxConnecting: 5,
    maxIdleTimeMS: 60_000,
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
  });
}

/**
 * Returns a process-local MongoClient singleton cached on globalThis.
 * - Reuses the same client across requests and Next.js hot reloads.
 * - Never closes the client after individual requests.
 * - Clears the cached connection promise ONLY if that active attempt fails,
 *   so a transient startup failure never poisons future requests.
 */
export function getMongoClient() {
  const uri = getMongoUri();

  if (!globalForMongo.__pizzahubMongoClient) {
    globalForMongo.__pizzahubMongoClient = createMongoClient(uri);
  }

  return globalForMongo.__pizzahubMongoClient;
}

export async function connectMongo() {
  const client = getMongoClient();

  if (!globalForMongo.__pizzahubMongoPromise) {
    const pendingPromise = client.connect().catch((err) => {
      if (globalForMongo.__pizzahubMongoPromise === pendingPromise) {
        globalForMongo.__pizzahubMongoPromise = null;
      }
      if (globalForMongo.__pizzahubMongoClient === client) {
        globalForMongo.__pizzahubMongoClient = null;
      }
      throw err;
    });

    globalForMongo.__pizzahubMongoPromise = pendingPromise;
  }

  return globalForMongo.__pizzahubMongoPromise;
}

export function getMongoDb() {
  const uri = getMongoUri();
  const client = getMongoClient();
  const dbName = resolveDatabaseName(uri);
  return client.db(dbName);
}

export function getDatabaseName() {
  return resolveDatabaseName(getMongoUri());
}
