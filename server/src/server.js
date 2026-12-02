import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const port = Number(process.env.PORT) || 5000;
if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured.');

try {
  await connectDB();
  app.listen(port, () => console.info(`API listening on port ${port}`));
} catch (error) {
  console.error('Server startup failed:', error.message);
  process.exit(1);
}
