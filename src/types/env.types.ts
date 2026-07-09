/**
 * Tipos que representan la estructura de las variables de entorno.
 * Usados para tipar process.env de forma segura.
 */

export type Environment = 'development' | 'qa' | 'staging' | 'production';

export interface EnvConfig {
  /** Nombre del entorno activo */
  ENV: Environment;

  /** URL base de la aplicación web bajo prueba */
  BASE_URL: string;

  /** URL base de la API REST */
  API_BASE_URL: string;

  /** Credenciales del usuario de prueba */
  TEST_USER_EMAIL: string;
  TEST_USER_PASSWORD: string;

  /** API Key para autenticación de endpoints REST */
  API_KEY: string;

  /** Timeout global en ms (default: 60000) */
  DEFAULT_TIMEOUT: number;
}

/**
 * Extensión del namespace global de Node.js para tipar process.env.
 * Esto permite autocompletado y validación de tipos en todo el proyecto.
 */
declare global {
  namespace NodeJS {
    interface ProcessEnv extends Partial<Record<keyof EnvConfig, string>> {
      ENV?: Environment;
      CI?: string;
    }
  }
}
