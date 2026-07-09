import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';
import type { Environment, EnvConfig } from '../types/env.types';

/**
 * Carga las variables de entorno desde el archivo .env.<ENV>.
 *
 * Orden de prioridad:
 * 1. Variables ya definidas en el shell (CI, Docker, etc.) — tienen prioridad
 * 2. Archivo .env.<ENV> (development / qa / production)
 * 3. Archivo .env genérico como fallback
 *
 * @example
 * // En playwright.config.ts:
 * import { loadEnv } from './src/utils/env';
 * loadEnv();
 */
export function loadEnv(): void {
  const env: Environment = (process.env['ENV'] as Environment) ?? 'development';
  const projectRoot = path.resolve(__dirname, '../../');

  // Archivos en orden de prioridad (el último sobreescribe el anterior)
  const envFiles = [
    path.join(projectRoot, '.env'),           // Fallback genérico
    path.join(projectRoot, `.env.${env}`),    // Específico del entorno
  ];

  for (const filePath of envFiles) {
    if (fs.existsSync(filePath)) {
      dotenv.config({ path: filePath, override: false });
      console.info(`[ENV] Loaded: ${filePath}`);
    }
  }

  // Validar variables obligatorias
  validateRequiredEnvVars();
}

/**
 * Valida que todas las variables de entorno obligatorias estén definidas.
 * Lanza un error descriptivo si alguna falta.
 */
function validateRequiredEnvVars(): void {
  const required: (keyof EnvConfig)[] = ['BASE_URL', 'API_BASE_URL'];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `[ENV] Missing required environment variables: ${missing.join(', ')}\n` +
        `Please check your .env.${process.env['ENV'] ?? 'development'} file.`,
    );
  }
}

/**
 * Obtiene una variable de entorno de forma segura con tipo.
 * Lanza un error si no está definida y no se proporciona valor por defecto.
 *
 * @param key - Nombre de la variable de entorno
 * @param defaultValue - Valor por defecto opcional
 * @returns El valor de la variable de entorno
 *
 * @example
 * const apiUrl = getEnv('API_BASE_URL');
 * const timeout = getEnv('DEFAULT_TIMEOUT', '60000');
 */
export function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;

  if (value === undefined) {
    throw new Error(
      `[ENV] Environment variable "${key}" is not defined. ` +
        `Add it to your .env.${process.env['ENV'] ?? 'development'} file.`,
    );
  }

  return value;
}

/**
 * Obtiene una variable de entorno como número.
 */
export function getEnvNumber(key: string, defaultValue?: number): number {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue !== undefined) return defaultValue;
    throw new Error(`[ENV] Environment variable "${key}" is not defined.`);
  }
  const num = Number(value);
  if (isNaN(num)) {
    throw new Error(`[ENV] Environment variable "${key}" must be a number, got: "${value}"`);
  }
  return num;
}

/**
 * Obtiene una variable de entorno como booleano.
 */
export function getEnvBoolean(key: string, defaultValue?: boolean): boolean {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue !== undefined) return defaultValue;
    throw new Error(`[ENV] Environment variable "${key}" is not defined.`);
  }
  return value.toLowerCase() === 'true' || value === '1';
}

/**
 * Retorna el entorno activo tipado.
 */
export function getActiveEnv(): Environment {
  return (process.env['ENV'] as Environment) ?? 'development';
}

/**
 * Retorna true si el proceso se ejecuta en un entorno de CI.
 */
export function isCI(): boolean {
  return !!process.env['CI'];
}
