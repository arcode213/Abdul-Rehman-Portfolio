import './config/env'; // MUST be first — loads .env before any module reads process.env
import app from './app';
import { connectDB } from './config/db';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // 1. Database Connection Initialization
  await connectDB();

  // 2. HTTP Server Listener Bootup
  const server = app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`   Dev Portfolio CMS Backend running on Port ${PORT}`);
    console.log(`   Active Mode: [${process.env.NODE_ENV || 'production'}]`);
    console.log(`=================================================`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err: any) => {
    console.error(`UNHANDLED REJECTION: ${err.message}`);
    // Close server & exit process
    server.close(() => process.exit(1));
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (err: any) => {
    console.error(`UNCAUGHT EXCEPTION: ${err.message}`);
    process.exit(1);
  });
};

startServer();
