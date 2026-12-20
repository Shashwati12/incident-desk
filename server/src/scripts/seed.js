import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { seedDatabase } from './seedDatabase.js';

// Seeding deletes everything first, so a database with data needs --force.
async function run() {
  await connectDatabase(env.MONGO_URI);

  if ((await User.exists({})) && !process.argv.includes('--force')) {
    console.error('The database already has data. To delete it and load the samples, run:');
    console.error('  npm run seed:reset');
    process.exitCode = 1;
    return;
  }

  await seedDatabase();
  console.log('Sample data loaded. Log in with:');
  console.log('  Admin:  admin@incidentdesk.dev  / DemoAdmin123');
  console.log('  Member: member@incidentdesk.dev / DemoMember123');
}

run()
  .catch((error) => {
    console.error(`Seeding failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(disconnectDatabase);
