import mongoose from 'mongoose';
import dns from 'node:dns';

/**
 * Node's built-in DNS resolver (c-ares) can fail the SRV/TXT lookups that a
 * `mongodb+srv://` connection string requires — surfacing as
 * `querySrv ECONNREFUSED` — on Windows and multi-homed machines (e.g. Ethernet
 * and Wi-Fi both active) even when the OS resolver works fine. Pinning a
 * reliable public DNS makes Atlas SRV records resolve. Override with the
 * DNS_SERVERS env (comma-separated) if you need specific resolvers.
 */
const pinDnsForSrv = (mongoURI: string): void => {
  if (!mongoURI.startsWith('mongodb+srv://')) return;
  // On Vercel (AWS Lambda) the platform's own resolver handles Atlas SRV records
  // correctly; forcing external public DNS there can slow or break lookups. Only
  // pin DNS in local/self-hosted environments where the c-ares issue appears.
  if (process.env.VERCEL) return;
  const servers = (process.env.DNS_SERVERS || '8.8.8.8,1.1.1.1')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  try {
    dns.setServers(servers);
    console.log(`🌐 Pinned DNS resolvers for Atlas SRV lookup: ${servers.join(', ')}`);
  } catch (err: any) {
    console.warn(`Could not set custom DNS servers (${err?.message}); using system defaults.`);
  }
};

/**
 * Connect to MongoDB with automatic retry. The server process is kept alive
 * even if the database is temporarily unreachable or credentials are wrong —
 * it keeps retrying and connects as soon as the DB becomes available, instead
 * of crashing the whole API on boot.
 */
export const connectDB = async (): Promise<void> => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    console.error('CRITICAL: MONGODB_URI is not defined in the environment variables.');
    console.error('Create backend/.env (copy from backend/.env.example) and set MONGODB_URI.');
    return;
  }

  pinDnsForSrv(mongoURI);

  mongoose.connection.on('connected', () => {
    console.log('✅ MongoDB connected successfully to Atlas.');
  });
  mongoose.connection.on('error', (err) => {
    console.error(`MongoDB connection error: ${err.message}`);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB connection disconnected.');
  });

  const attempt = async (retriesLeft: number, delayMs: number): Promise<void> => {
    try {
      await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 10000 });
    } catch (error: any) {
      console.error(`❌ Error connecting to MongoDB: ${error.message}`);
      if (/bad auth|authentication failed/i.test(error.message)) {
        console.error(
          '   → Your MongoDB username/password are being rejected. Verify the DB user ' +
            'credentials and Network Access (IP allowlist) in your Atlas dashboard.'
        );
      }
      if (/querySrv|ENOTFOUND|ECONNREFUSED|ETIMEOUT|EAI_AGAIN/i.test(error.message)) {
        console.error(
          '   → DNS lookup for the Atlas cluster failed. This is usually Node\'s DNS ' +
            'resolver, not your credentials. Try setting DNS_SERVERS in backend/.env ' +
            '(e.g. 8.8.8.8,1.1.1.1), or use the non-SRV connection string from Atlas ' +
            '("Drivers" → "mongodb://" standard connection).'
        );
      }
      if (retriesLeft > 0) {
        console.warn(`   Retrying in ${delayMs / 1000}s… (${retriesLeft} attempts left)`);
        setTimeout(() => attempt(retriesLeft - 1, delayMs), delayMs);
      } else {
        console.error('   Giving up automatic retries. Fix the connection string and restart.');
      }
    }
  };

  await attempt(5, 5000);
};
