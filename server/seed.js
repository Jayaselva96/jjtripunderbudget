import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Destination from './models/Destination.js';
import BudgetTrip from './models/BudgetTrip.js';
import { destinations } from '../src/data/destinations.js';
import { budgetTrips } from '../src/data/budgetTrips.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function seed() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not defined in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Destination.deleteMany({});
    await Destination.insertMany(destinations);
    console.log(`Seeded ${destinations.length} destinations`);

    await BudgetTrip.deleteMany({});
    await BudgetTrip.insertMany(budgetTrips);
    console.log(`Seeded ${budgetTrips.length} budget trips`);

    await mongoose.disconnect();
    console.log('Done!');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
