import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler';
import authRouter from './routes/authRoutes';
import mediaRouter from './routes/mediaRoutes';
import projectRouter from './routes/projectRoutes';
import blogRouter from './routes/blogRoutes';
import settingsRouter from './routes/settingsRoutes';
import messageRouter from './routes/messageRoutes';
import skillRouter from './routes/skillRoutes';
import testimonialRouter from './routes/testimonialRoutes';
import experienceRouter from './routes/experienceRoutes';
import aiRouter from './routes/aiRoutes';

// Load environment variables
dotenv.config();

const app: Application = express();

// --- Premium Security & Middleware Orchestration ---
app.use(helmet());

// Configure CORS to whitelist local and production frontends
const whitelist = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  process.env.ADMIN_URL || 'http://localhost:5173',
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || whitelist.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Blocked by CORS policy. Unwhitelisted origin.'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// --- Health Ping Hook (Keep-awake & Status monitoring) ---
app.get('/api/v1/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    status: 'operational',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// --- Dynamic Route Wireframes (Placeholders) ---
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/media', mediaRouter);
app.use('/api/v1/projects', projectRouter);
app.use('/api/v1/blogs', blogRouter);
app.use('/api/v1/messages', messageRouter);
app.use('/api/v1/skills', skillRouter);
app.use('/api/v1/testimonials', testimonialRouter);
app.use('/api/v1/experiences', experienceRouter);
app.use('/api/v1/settings', settingsRouter);
app.use('/api/v1/ai', aiRouter);

// --- Error Boundary Trigger ---
app.use(errorHandler);

export default app;
