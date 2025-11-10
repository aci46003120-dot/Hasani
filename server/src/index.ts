import { createApp } from './app.js';
import { env } from './config/env.js';
import { pool, runMigrations } from './config/database.js';
import { ensureDefaultAdmin } from './services/authService.js';

async function bootstrap() {
  const app = createApp();

  await runMigrations();

  const defaultAdmin = {
    name: process.env.DEFAULT_ADMIN_NAME ?? 'Super Admin',
    email: process.env.DEFAULT_ADMIN_EMAIL ?? 'admin@example.com',
    password: process.env.DEFAULT_ADMIN_PASSWORD ?? 'change-me-now',
  };

  await ensureDefaultAdmin(defaultAdmin);

  const server = app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
  });

  const gracefulShutdown = async () => {
    console.log('Shutting down gracefully...');
    server.close(() => {
      pool.end()
        .then(() => {
          console.log('Database pool closed.');
          process.exit(0);
        })
        .catch((err) => {
          console.error('Error closing pool', err);
          process.exit(1);
        });
    });
  };

  process.on('SIGINT', gracefulShutdown);
  process.on('SIGTERM', gracefulShutdown);
}

bootstrap().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

