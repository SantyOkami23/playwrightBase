import { test, expect } from '../../src/fixtures';

/**
 * Suite: Autenticación — Login
 *
 * Cubre los flujos principales de inicio de sesión en SauceDemo.
 * Tags: @ui @smoke @regression
 *
 * Aplicación bajo prueba: https://www.saucedemo.com
 * Documentación de usuarios de prueba:
 * - standard_user / secret_sauce  → Login exitoso
 * - locked_out_user / secret_sauce → Usuario bloqueado
 * - problem_user / secret_sauce   → Comportamiento con errores visuales
 */
test.describe('Authentication — Login @ui', () => {

  // ── Precondición: navegar a la página antes de cada test ──────────────────
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigate();
    await loginPage.assertPageLoaded();
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Casos Positivos
  // ─────────────────────────────────────────────────────────────────────────

  test(
    'should login successfully with valid credentials @smoke',
    async ({ loginPage }) => {
      // Arrange
      const credentials = {
        username: process.env['TEST_USER_EMAIL'] ?? 'standard_user',
        password: process.env['TEST_USER_PASSWORD'] ?? 'secret_sauce',
      };

      // Act
      await loginPage.login(credentials);

      // Assert
      await loginPage.assertLoginSuccess();
    },
  );

  test(
    'should redirect to inventory page after successful login @smoke',
    async ({ loginPage, page }) => {
      await loginPage.login({
        username: 'standard_user',
        password: 'secret_sauce',
      });

      // Verificar URL con expect nativo de Playwright (web-first assertion)
      await expect(page).toHaveURL(/inventory\.html/);
      await expect(page).toHaveTitle(/Swag Labs/);
    },
  );

  // ─────────────────────────────────────────────────────────────────────────
  // Casos Negativos / Validaciones
  // ─────────────────────────────────────────────────────────────────────────

  test(
    'should show error when username is empty @regression',
    async ({ loginPage }) => {
      // Act: intentar login sin username
      await loginPage.enterPassword('secret_sauce');
      await loginPage.clickLoginButton();

      // Assert
      await loginPage.assertErrorMessage('Username is required');
    },
  );

  test(
    'should show error when password is empty @regression',
    async ({ loginPage }) => {
      await loginPage.enterUsername('standard_user');
      await loginPage.clickLoginButton();

      await loginPage.assertErrorMessage('Password is required');
    },
  );

  test(
    'should show error for locked-out user @regression',
    async ({ loginPage }) => {
      await loginPage.login({
        username: 'locked_out_user',
        password: 'secret_sauce',
      });

      await loginPage.assertErrorMessage('Sorry, this user has been locked out');
    },
  );

  test(
    'should show error for invalid credentials @regression',
    async ({ loginPage }) => {
      await loginPage.login({
        username: 'invalid_user@test.com',
        password: 'WrongPassword!',
      });

      await loginPage.assertErrorMessage(
        /Username and password do not match|do not match any user/i,
      );
    },
  );

  test(
    'should show error when both fields are empty @regression',
    async ({ loginPage }) => {
      await loginPage.clickLoginButton();

      await loginPage.assertErrorMessage('Username is required');
      await loginPage.assertVisible(
        loginPage.errorMessage,
        'Error message should be visible',
      );
    },
  );

  // ─────────────────────────────────────────────────────────────────────────
  // Accesibilidad / UX
  // ─────────────────────────────────────────────────────────────────────────

  test(
    'should have correct page title @regression',
    async ({ loginPage }) => {
      await loginPage.assertTitle(/Swag Labs/);
    },
  );

  test(
    'should allow submitting form with Enter key @regression',
    async ({ loginPage, page }) => {
      await loginPage.enterUsername('standard_user');
      await loginPage.enterPassword('secret_sauce');

      // Presionar Enter en el campo de password
      await page.locator('#password').press('Enter');

      await loginPage.assertLoginSuccess();
    },
  );
});
