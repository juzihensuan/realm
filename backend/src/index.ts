import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { MongoClient } from 'mongodb';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import forwardingRulesRoutes from './routes/forwardingRules';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'healthy', database: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', database: 'disconnected' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/forwarding-rules', forwardingRulesRoutes);

const mongoClient = new MongoClient(process.env.MONGODB_URI || 'mongodb://mongo:27017/realmdb');

async function startServer() {
  try {
    await mongoClient.connect();
    console.log('Connected to MongoDB');

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  await mongoClient.close();
  process.exit(0);
});
