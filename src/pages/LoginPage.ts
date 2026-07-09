import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { logger } from '../utils/logger';

/**
 * Credenciales de login tipadas.
 */
export interface LoginCredentials {
  username: string;
  password: string;
}

/**
 * LoginPage — Page Object para la página de inicio de sesión.
 *
 * Modela la página de login de SauceDemo (https://www.saucedemo.com)
 * como ejemplo de implementación concreta del POM.
 *
 * @example
 * const loginPage = new LoginPage(page);
 * await loginPage.navigate();
 * await loginPage.login({ username: 'standard_user', password: 'secret_sauce' });
 * await loginPage.assertLoginSuccess();
 */
export class LoginPage extends BasePage {
  // ─── Locators (el corazón del POM) ──────────────────────────────────────
  //
  // Se usan getters para obtener el locator en el momento de uso,
  // no en la construcción, lo que evita problemas con páginas dinámicas.
  // Se prioriza: role > testId > placeholder > CSS (orden de preferencia de Playwright)

  get usernameInput(): Locator {
    return this.page.locator('#user-name');
  }

  get passwordInput(): Locator {
    return this.page.locator('#password');
  }

  get loginButton(): Locator {
    return this.page.locator('#login-button');
  }

  get errorMessage(): Locator {
    return this.page.locator('[data-test="error"]');
  }

  get logoHeading(): Locator {
    return this.page.locator('.login_logo');
  }

  /** Locator del contenedor principal post-login (inventario) */
  get inventoryContainer(): Locator {
    return this.page.locator('#inventory_container').first();
  }

  get pageTitle(): Locator {
    return this.page.locator('.title');
  }

  // ─── Constructor ─────────────────────────────────────────────────────────

  constructor(page: Page) {
    super(page, '/');
  }

  // ─── Acciones ────────────────────────────────────────────────────────────

  /**
   * Realiza el flujo completo de inicio de sesión.
   *
   * @param credentials - Username y password del usuario de prueba
   */
  async login(credentials: LoginCredentials): Promise<void> {
    logger.step('Login', `as "${credentials.username}"`);

    await this.fill(this.usernameInput, credentials.username, 'username');
    await this.fill(this.passwordInput, credentials.password, 'password');
    await this.click(this.loginButton, 'login button');
  }

  /**
   * Ingresa solo el username (para casos de prueba parciales).
   */
  async enterUsername(username: string): Promise<void> {
    await this.fill(this.usernameInput, username, 'username');
  }

  /**
   * Ingresa solo el password (para casos de prueba parciales).
   */
  async enterPassword(password: string): Promise<void> {
    await this.fill(this.passwordInput, password, 'password');
  }

  /**
   * Hace click en el botón de login sin ingresar credenciales.
   */
  async clickLoginButton(): Promise<void> {
    await this.click(this.loginButton, 'login button');
  }

  // ─── Aserciones de Dominio ───────────────────────────────────────────────

  /**
   * Verifica que el login fue exitoso: el inventario de productos es visible.
   */
  async assertLoginSuccess(): Promise<void> {
    logger.step('Assert', 'Login success — inventory visible');
    await expect(this.inventoryContainer).toBeVisible({ timeout: 15_000 });
    await expect(this.page).toHaveURL(/inventory/);
  }

  /**
   * Verifica que se muestra un mensaje de error con el texto esperado.
   *
   * @param expectedText - Texto o regex del mensaje de error esperado
   */
  async assertErrorMessage(expectedText: string | RegExp): Promise<void> {
    logger.step('Assert', `Error message: "${expectedText.toString()}"`);
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(expectedText);
  }

  /**
   * Verifica que el logo de la aplicación está visible (página cargada).
   */
  async assertPageLoaded(): Promise<void> {
    await expect(this.logoHeading).toBeVisible();
  }

  /**
   * Verifica que el campo de error del username está resaltado en rojo.
   */
  async assertUsernameFieldError(): Promise<void> {
    await expect(this.usernameInput).toHaveClass(/error/);
  }
}
