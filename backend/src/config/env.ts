import dotenv from 'dotenv';

// Load environment variables as the very FIRST thing the app does, before any
// other module (redis, gemini, email, db) reads process.env at import time.
// This module must be imported before everything else in the entry point.
dotenv.config();

export {};
