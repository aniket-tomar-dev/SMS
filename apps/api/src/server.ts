import express, { Request, Response, NextFunction } from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import authRoutes from './routes/auth';
import dashboardRoutes from './routes/dashboard';
import studentsRoutes from './routes/students';
import teachersRoutes from './routes/teachers';
import academicsRoutes from './routes/academics';
import attendanceRoutes from './routes/attendance';
import feesRoutes from './routes/fees';
import assessmentsRoutes from './routes/assessments';
import homeworkRoutes from './routes/homework';
import noticesRoutes from './routes/notices';
import communicationRoutes from './routes/communication';
import aiRoutes from './routes/ai';
import reportsRoutes from './routes/reports';

const app = express();
const server = http.createServer(app);

// Socket.IO
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.set('io', io);

io.on('connection', (socket) => {
  socket.on('join_conversation', (conversationId: string) => {
    socket.join(conversationId);
  });

  socket.on('leave_conversation', (conversationId: string) => {
    socket.leave(conversationId);
  });
});

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/students', studentsRoutes);
app.use('/api/v1/teachers', teachersRoutes);
app.use('/api/v1/academics', academicsRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/fees', feesRoutes);
app.use('/api/v1/assessments', assessmentsRoutes);
app.use('/api/v1/homework', homeworkRoutes);
app.use('/api/v1/notices', noticesRoutes);
app.use('/api/v1/communication', communicationRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/reports', reportsRoutes);

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'EduFlow API', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
  });
});

const PORT = parseInt(process.env.PORT || '4000', 10);

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => {
    console.log(`🚀 EduFlow API server running on http://localhost:${PORT}`);
    console.log(`📡 Socket.IO server attached and active`);
  });
}

export { app, server };
