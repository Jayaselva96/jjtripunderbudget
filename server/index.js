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
const { default: appConfigRouter } = await import('./routes/appConfig.js');
const { default: bannersRouter } = await import('./routes/banners.js');
const { default: routesRouter } = await import('./routes/routes.js');
const { default: adminRouter } = await import('./routes/admin.js');
const { getOrCreateAppConfig } = await import('./utils/appConfigHelper.js');
const { createRateLimiter } = await import('./middleware/rateLimit.js');

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Lightweight rate limiting for public & admin routes
const publicLimiter = createRateLimiter({ windowMs: 60_000, max: 180 });
const adminLimiter = createRateLimiter({ windowMs: 60_000, max: 90 });

// Existing routes (preserved)
app.use('/api/destinations', publicLimiter, destinationsRouter);
app.use('/api/budget-trips', publicLimiter, budgetTripsRouter);
app.use('/api/saved-trips', publicLimiter, savedTripsRouter);
app.use('/api/auth', publicLimiter, authRouter);
app.use('/api/ai', publicLimiter, aiRouter);

// Dynamic Content Management, Branding & App Version APIs
app.use('/api/app', publicLimiter, appConfigRouter);
app.use('/api/banners', publicLimiter, bannersRouter);
app.use('/api/routes', publicLimiter, routesRouter);
app.use('/api/admin', adminLimiter, adminRouter);

app.get('/api/content/version', publicLimiter, async (_req, res) => {
  try {
    const cfg = await getOrCreateAppConfig();
    res.json({
      contentVersion: cfg.contentVersion,
      updatedAt: cfg.updatedAt,
    });
  } catch {
    res.status(500).json({ error: 'Failed to load content version.' });
  }
});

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
    service: 'TRUNDET API',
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
      console.log(`TRUNDET Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

startServer();
