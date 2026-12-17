import env from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';

/**
 * Entry point: connect to MongoDB first, then start listening.
 * Shuts down cleanly on Ctrl+C or when the hosting platform stops the process.
 */
async function start() {
  try {
    await connectDB();
  } catch (err) {
    console.error('✖ Could not connect to MongoDB. Is it running, and is MONGO_URI correct?');
    console.error(`  ${err.message}`);
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`✔ API running in ${env.nodeEnv} mode on http://localhost:${env.port}`);
    console.log(`  Health check: http://localhost:${env.port}/api/health`);
  });

  const shutdown = (signal) => {
    console.log(`\n${signal} received, shutting down…`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    // Force exit if connections do not close in time.
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('unhandledRejection', (reason) => {
    console.error('✖ Unhandled promise rejection:', reason);
    shutdown('unhandledRejection');
  });
}

start();
