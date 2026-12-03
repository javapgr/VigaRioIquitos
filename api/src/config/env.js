import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_USER: z.string().default('root'),
  DB_PASSWORD: z.string().default(''),
  DB_NAME: z.string().default('vigia_rio'),
  DB_ALLOW_PUBLIC_KEY_RETRIEVAL: z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
  DB_TIME_ZONE: z.string().regex(/^(Z|local|[+-]\d{2}:\d{2})$/).default('-05:00'),
  CORS_ORIGINS: z.string().default('http://localhost:5173'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET debe tener al menos 16 caracteres'),
  JWT_EXPIRES_IN: z.string().default('2h')
}).transform((value) => ({
  port: value.PORT,
  db: { host: value.DB_HOST, port: value.DB_PORT, user: value.DB_USER, password: value.DB_PASSWORD, database: value.DB_NAME, timezone: value.DB_TIME_ZONE, allowPublicKeyRetrieval: value.DB_ALLOW_PUBLIC_KEY_RETRIEVAL },
  jwt: { secret: value.JWT_SECRET, expiresIn: value.JWT_EXPIRES_IN },
  corsOrigins: value.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
}));

const parsed = schema.safeParse(process.env);
if (!parsed.success) throw new Error(`Configuracion invalida: ${parsed.error.message}`);
export const env = parsed.data;
