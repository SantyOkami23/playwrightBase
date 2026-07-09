import { test as base, type APIRequestContext } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ApiClient } from '../api/ApiClient';
import { UsersApi } from '../api/endpoints/UsersApi';
import { loadEnv } from '../utils/env';

// Cargar env en el fixture (cuando se usa sin playwright.config.ts)
loadEnv();

/**
 * Definición del tipo de los fixtures personalizados.
 * Cada propiedad es inyectable en cualquier test que use este fixture.
 */
export type CustomFixtures = {
  /** Página de login lista para interactuar */
  loginPage: LoginPage;

  /** Cliente genérico de API */
  apiClient: ApiClient;

  /** Helper específico del recurso /users */
  usersApi: UsersApi;

  /** APIRequestContext configurada con la API_BASE_URL */
  apiRequest: APIRequestContext;
};

/**
 * Fixtures personalizados que extienden el `test` base de Playwright.
 *
 * Úsalos en lugar del `test` base para tener acceso a las pages y clients:
 *
 * @example
 * // En tu archivo .spec.ts:
 * import { test, expect } from '../../src/fixtures';
 *
 * test('should login', async ({ loginPage }) => {
 *   await loginPage.navigate();
 *   await loginPage.login({ username: 'user', password: 'pass' });
 *   await loginPage.assertLoginSuccess();
 * });
 */
export const test = base.extend<CustomFixtures>({
  // ─── UI Fixtures ────────────────────────────────────────────────────────

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
    // Teardown: captura screenshot si el test falló
    // (Playwright lo hace automáticamente con screenshot: 'only-on-failure')
  },

  // ─── API Fixtures ────────────────────────────────────────────────────────

  // Sobrescribir el request context con la URL base de la API
  apiRequest: async ({ playwright }, use) => {
    const apiContext = await playwright.request.newContext({
      baseURL: process.env['API_BASE_URL'] ?? 'https://jsonplaceholder.typicode.com',
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });
    await use(apiContext);
    await apiContext.dispose();
  },

  apiClient: async ({ apiRequest }, use) => {
    const client = new ApiClient(apiRequest);
    await use(client);
  },

  usersApi: async ({ apiClient }, use) => {
    const usersApi = new UsersApi(apiClient);
    await use(usersApi);
  },
});

// Re-exportar expect para que los tests solo importen desde este módulo
export { expect } from '@playwright/test';
