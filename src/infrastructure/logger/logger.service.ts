// === INFRASTRUCTURE LAYER: LOGGER ===
import pino from 'pino';

// --- Initialize Logger Singleton ---
export const logger = pino({
    level: process.env.LOG_LEVEL || 'info',

    // 1. Enable pretty formatting only in development mode
    transport: process.env.NODE_ENV !== 'production' ? {
        target: 'pino-pretty',
        options: {
            colorize: true,
            translateTime: 'SYS:standard',
            // 2. Omit unnecessary system metrics (pid, hostname) to reduce noise
            ignore: 'pid,hostname',
        }
    } : undefined,
});