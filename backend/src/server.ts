import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db';
import routes from './routes';
import { errorHandler } from './middleware/error';

const app = express();
const origins = (process.env.CLIENT_URLS || '').split(',').map((s) => s.trim());

app.use(cors({ origin: origins }));
app.use(express.json());

app.get('/', (_req, res) => res.json({ ok: true, api: 'Sistema de citas' }));
app.use('/api', routes);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`)))
  .catch((e) => {
    console.error('Error al conectar con MongoDB:', e.message);
    process.exit(1);
  });