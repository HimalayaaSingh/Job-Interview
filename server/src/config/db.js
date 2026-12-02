import dns from 'node:dns';
import mongoose from 'mongoose';

// Use public DNS so the mongodb+srv lookup works on networks that block SRV queries.
// Must run before mongoose.connect().
dns.setServers(['8.8.8.8', '1.1.1.1']);

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not configured.');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.info(`MongoDB connected: ${mongoose.connection.host}`);
}
