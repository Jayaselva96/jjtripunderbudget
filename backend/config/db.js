import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in backend/.env');
  }

  await mongoose.connect(uri, {
    ...(process.env.DB_NAME ? { dbName: process.env.DB_NAME } : {}),
  });
  console.log('MongoDB connected');
}
