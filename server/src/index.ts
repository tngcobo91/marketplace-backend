
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { PORT, CLIENT_URL, UPLOAD_DIR } from './config';
import path from 'path';
import fs from 'fs';
import authRoutes from './routes/auth';
import listingRoutes from './routes/listings';
import bidRoutes from './routes/bids';
import adminRoutes from './routes/admin';
import transactionRoutes from './routes/transactions';
import notificationRoutes from './routes/notifications';
import { registerBidSocket } from './sockets/bids';
import { startSchedulers } from './services/scheduler';

const app = express();
app.use(cors({ origin: CLIENT_URL.split(',').map(s=>s.trim()), credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static uploads
const uploadPath = path.join(process.cwd(), UPLOAD_DIR);
if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
app.use('/uploads', express.static(uploadPath));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/bids', bidRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/notifications', notificationRoutes);

// Health
app.get('/api/health', (_req, res) => res.json({ ok: true }));

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: CLIENT_URL.split(',').map(s=>s.trim()) } });

registerBidSocket(io);

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Start background jobs
startSchedulers();
