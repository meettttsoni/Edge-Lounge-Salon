import { MongoClient, type Db } from 'mongodb';

let cachedClientPromise: Promise<MongoClient> | null = null;

export function hasMongo(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim());
}

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is not configured');
  }
  if (!cachedClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 7000
    });
    cachedClientPromise = client.connect().catch((err) => {
      cachedClientPromise = null;
      throw err;
    });
  }
  const client = await cachedClientPromise;
  const dbName = (process.env.MONGODB_DB_NAME || 'lumiere_salon').trim();
  return client.db(dbName);
}
