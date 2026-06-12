import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URL;
const dbName = process.env.DB_NAME || 'iitr_cultural_assets';

let cached = global._mongoClient;
if (!cached) {
  cached = global._mongoClient = { client: null, promise: null, seeded: false };
}

export async function getDb() {
  if (cached.client) return cached.client.db(dbName);
  if (!cached.promise) {
    cached.promise = new MongoClient(uri, { maxPoolSize: 10 }).connect();
  }
  cached.client = await cached.promise;
  // Ensure indexes
  const db = cached.client.db(dbName);
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('assets').createIndex({ category: 1 });
  await db.collection('bookings').createIndex({ userId: 1 });
  await db.collection('bookings').createIndex({ assetId: 1 });
  await db.collection('notifications').createIndex({ userId: 1, read: 1 });

  // Auto-seed on first connection if DB is empty
  if (!cached.seeded) {
    cached.seeded = true;
    const count = await db.collection('users').countDocuments();
    if (count === 0) {
      // Dynamically import to avoid circular dependency issues
      const { seedDatabase } = await import('./seed.js');
      await seedDatabase().catch((e) => console.warn('Auto-seed failed:', e.message));
    }
  }

  return db;
}