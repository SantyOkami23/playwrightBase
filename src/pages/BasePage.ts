import { type Page, type Locator, expect } from '@playwright/test';
import { logger } from '../utils/logger';

/**
 * BasePage — Clase base para todos los Page Objects.
 *
 * Centraliza comportamientos comunes:
 * - Navegación con espera de carga
 * - Aserciones de URL/título
 * - Screenshots y manejo de errores
 * - Logging de acciones
 *
 * @example
 * class LoginPage extends BasePage {
 *   constructor(page: Page) {
 *     super(page, '/login');
 *   }
 * }
 */
export abstract class BasePage {
  protected readonly page: Page;
  protected readonly path: string;

  constructor(page: Page, path: string) {
    this.page = page;
    this.path = path;
  }

  // ─── Navegación ──────────────────────────────────────────────────────────

  /**
   * Navega a la URL del Page Object y espera que la red esté estable.
   * Usa la `baseURL` definida en playwright.config.ts.
   */
  async navigate(): Promise<void> {
    logger.step(`Navigate to ${this.path}`);
    await this.page.goto(this.path, { waitUntil: 'networkidle' });
  }

  /**
   * Navega a una URL completa arbitraria.
   */
  async navigateTo(url: string): Promise<void> {
    logger.step(`Navigate to ${url}`);
    await this.page.goto(url, { waitUntil: 'networkidle' });
  }

  /**
   * Espera que la página esté completamente cargada.
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  // ─── Aserciones ──────────────────────────────────────────────────────────

  /**
   * Verifica que la URL actual contenga el path del Page Object.
   */
  async assertOnCorrectPage(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(this.path));
  }

  /**
   * Verifica que el título de la página sea el esperado.
   */
  async assertTitle(expectedTitle: string | RegExp): Promise<void> {
    await expect(this.page).toHaveTitle(expectedTitle);
  }

  // ─── Interacciones Comunes ───────────────────────────────────────────────

  /**
   * Hace click en un locator, esperando que sea visible antes.
   */
  async click(locator: Locator, description = 'element'): Promise<void> {
    logger.debug('BasePage', `Click on ${description}`);
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  /**
   * Escribe texto en un input, limpiando el contenido previo.
   */
  async fill(locator: Locator, text: string, description = 'input'): Promise<void> {
    logger.debug('BasePage', `Fill ${description} with "${text}"`);
    await locator.waitFor({ state: 'visible' });
    await locator.clear();
    await locator.fill(text);
  }

  /**
   * Selecciona una opción de un <select> por su texto visible.
   */
  async selectOption(locator: Locator, value: string): Promise<void> {
    await locator.selectOption({ label: value });
  }

  /**
   * Espera a que un locator sea visible, con timeout configurable.
   */
  async waitForVisible(locator: Locator, timeout = 10_000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Captura un screenshot con nombre descriptivo.
   * Los screenshots se guardan automáticamente en test-results/.
   */
  async takeScreenshot(name: string): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    await this.page.screenshot({
      path: `test-results/screenshots/${name}-${timestamp}.png`,
      fullPage: true,
    });
    logger.info('BasePage', `Screenshot saved: ${name}-${timestamp}.png`);
  }

  /**
   * Obtiene el texto visible de un locator.
   */
  async getText(locator: Locator): Promise<string> {
    return (await locator.textContent()) ?? '';
  }

  /**
   * Verifica que un locator esté visible.
   */
  async assertVisible(locator: Locator, errorMessage?: string): Promise<void> {
    await expect(locator, errorMessage).toBeVisible();
  }

  /**
   * Verifica que un locator NO esté visible.
   */
  async assertNotVisible(locator: Locator): Promise<void> {
    await expect(locator).not.toBeVisible();
  }

  /**
   * Verifica que un locator contenga el texto esperado.
   */
  async assertText(locator: Locator, expectedText: string | RegExp): Promise<void> {
    await expect(locator).toContainText(expectedText);
  }

  // ─── Scroll ───────────────────────────────────────────────────────────────

  /**
   * Hace scroll hasta un elemento y lo mantiene visible en el viewport.
   */
  async scrollToElement(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  // ─── Storage / Cookies ──────────────────────────────────────────────────

  /**
   * Limpia todas las cookies y el localStorage de la página.
   */
  async clearBrowserState(): Promise<void> {
    await this.page.context().clearCookies();
    // Cast is needed because tsconfig targets Node (no DOM lib) but evaluate runs in browser
    await this.page.evaluate(() =>
      (globalThis as unknown as { localStorage: { clear: () => void } }).localStorage.clear(),
    );
    logger.debug('BasePage', 'Browser state cleared');
  }
}
