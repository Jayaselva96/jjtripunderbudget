import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables before importing routes
dotenv.config({ path: path.resolve(__dirname, '../.env') });
console.log('JWT_SECRET available:', Boolean(process.env.JWT_SECRET));

const { default: express } = await import('express');
const { default: cors } = await import('cors');
const { default: mongoose } = await import('mongoose');

const { default: destinationsRouter } = await import('./routes/destinations.js');
const { default: budgetTripsRouter } = await import('./routes/budgetTrips.js');
const { default: savedTripsRouter } = await import('./routes/savedTrips.js');
const { default: authRouter } = await import('./routes/auth.js');
const { default: aiRouter } = await import('./routes/ai.js');
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/destinations', destinationsRouter);
app.use('/api/budget-trips', budgetTripsRouter);
app.use('/api/saved-trips', savedTripsRouter);
app.use('/api/auth', authRouter);
app.use('/api/ai', aiRouter);

app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  res.json({
    status: 'ok',
    database: states[dbState] || 'unknown',
  });
});

async function startServer() {
  if (!MONGODB_URI) {
    console.error('MONGODB_URI is not defined in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

startServer();
