import mongoose from 'mongoose';
import env from './env.js';

// NoSQL injection is blocked by middleware/sanitize.js (strips "$" keys from bodies),
// Express 5's flat query parser, and services that cast every input to String/Number.
// Only fields defined in a schema may be used in query filters.
mongoose.set('strictQuery', true);

/**
 * Connect to MongoDB. Retries a few times so the API survives
 * a database that starts a little later than the server (e.g. Docker).
 */
export async function connectDB({ retries = 5, delayMs = 3000 } = {}) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      const conn = await mongoose.connect(env.mongoUri, {
        serverSelectionTimeoutMS: 5000,
        autoIndex: !env.isProduction, // build indexes automatically in dev; use a migration in prod
      });
      console.log(`✔ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    } catch (err) {
      console.error(`✖ MongoDB connection failed (attempt ${attempt}/${retries}): ${err.message}`);
      if (attempt === retries) throw err;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  return null;
}

export async function disconnectDB() {
  await mongoose.connection.close();
}

/** Human-readable connection state for the health endpoint. */
export function dbState() {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return states[mongoose.connection.readyState] || 'unknown';
}
