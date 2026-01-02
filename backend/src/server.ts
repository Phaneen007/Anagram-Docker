import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import path from 'path';
import config from './config';
import { getDB } from './database';
import apiRoutes from './routes/api';

// Validate configuration
config.validate();

// Initialize database
getDB();

const app: Express = express();

// Middleware
app.use(helmet({
  contentSecurityPolicy: false // Disable for development
}));
app.use(cors({
  origin: config.server.corsOrigin.split(',').map(o => o.trim()),
  credentials: true
}));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// API routes
app.use('/api', apiRoutes);

// Serve static files from React build (for production)
const buildPath = path.join(__dirname, '../../frontend/dist');
app.use(express.static(buildPath));

// Serve index.html for all other routes (SPA support)
app.get('*', (req: Request, res: Response) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(buildPath, 'index.html'));
  } else {
    res.status(404).json({ error: 'API endpoint not found' });
  }
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: config.server.nodeEnv === 'development' ? err.message : 'Internal server error' 
  });
});

// Start server
const PORT = config.server.port;
app.listen(PORT, () => {
  console.log('========================================');
  console.log('  Anagram Challenge - Research Study');
  console.log('========================================');
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${config.server.nodeEnv}`);
  console.log(`Database: ${config.database.path}`);
  console.log(`LLM Model: ${config.llm.model}`);
  console.log(`CORS Origin: ${config.server.corsOrigin}`);
  console.log('========================================');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

export default app;
