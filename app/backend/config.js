export const config = {
  port: Number(process.env.PORT) || 3001,
  databaseUrl: process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/app',
  confirmCode: process.env.CONFIRM_CODE || '0451',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'jsAccessSecret',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'jsRefreshSecret',
    accessTtl: process.env.ACCESS_TTL || '15m',
    refreshTtl: process.env.REFRESH_TTL || '7d',
  },
}
