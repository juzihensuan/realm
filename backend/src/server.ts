import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import statsRoutes from './routes/statsRoutes';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/stats', statsRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Backend server is running on http://localhost:${PORT}`);
  console.log(`📊 Stats API available at http://localhost:${PORT}/api/stats`);
});

export default app;
