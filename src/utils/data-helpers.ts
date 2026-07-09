/**
 * Helpers para generación y manipulación de datos de prueba.
 * Útil para crear payloads únicos y evitar colisiones entre runs paralelos.
 */

/**
 * Genera un string único con timestamp y sufijo aleatorio.
 * Útil para crear usuarios, emails o nombres únicos en cada run.
 *
 * @param prefix - Prefijo identificador (e.g., 'user', 'order')
 * @returns String único como 'user_1719820800000_4f2a'
 */
export function uniqueString(prefix = 'test'): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 6);
  return `${prefix}_${timestamp}_${random}`;
}

/**
 * Genera un email único para pruebas.
 *
 * @param domain - Dominio del email (default: 'test.example.com')
 */
export function uniqueEmail(domain = 'test.example.com'): string {
  return `${uniqueString('auto')}@${domain}`;
}

/**
 * Genera un número entero aleatorio en un rango dado.
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Elige un elemento aleatorio de un array.
 */
export function randomFrom<T>(arr: T[]): T {
  if (arr.length === 0) throw new Error('[DataHelper] Cannot pick from empty array');
  return arr[randomInt(0, arr.length - 1)];
}

/**
 * Pausa la ejecución por N milisegundos.
 * ADVERTENCIA: Preferir waitForSelector o expect().toBeVisible() de Playwright.
 * Usar solo cuando sea estrictamente necesario (e.g., esperar un proceso externo).
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Formatea una fecha como string ISO legible para reportes.
 */
export function formatDate(date: Date = new Date()): string {
  return date.toISOString().replace('T', ' ').substring(0, 19);
}

/**
 * Carga y parsea un archivo JSON de test-data como tipo T.
 *
 * @param relativePath - Ruta relativa desde la raíz del proyecto (e.g., 'test-data/users.json')
 */
export function loadTestData<T>(relativePath: string): T {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const data = require(`../../${relativePath}`) as T;
  return data;
}
