import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { seedDatabase } from './scripts/seedDatabase.js';

async function start() {
  await connectDatabase(env.MONGO_URI);
  console.log('Connected to MongoDB');

  if (env.DEMO_MODE) {
    await seedDatabase();
    console.log('Demo mode: database reset to sample data');
  }

  const server = createApp().listen(env.PORT, (error) => {
    if (error) {
      console.error(`Could not start the server: ${error.message}`);
      process.exit(1);
    }
    console.log(`Server running on http://localhost:${env.PORT}`);
  });

  const shutDown = () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutDown);
  process.on('SIGTERM', shutDown);
}

start().catch((error) => {
  console.error(`Could not start the server: ${error.message}`);
  process.exit(1);
});
