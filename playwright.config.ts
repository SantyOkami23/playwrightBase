import { defineConfig, devices } from '@playwright/test';
import { loadEnv } from './src/utils/env';

// Cargar variables de entorno según el ENV activo
loadEnv();

const isCI = !!process.env.CI;
const BASE_URL = process.env.BASE_URL ?? 'https://www.example.com';
const API_BASE_URL = process.env.API_BASE_URL ?? 'https://jsonplaceholder.typicode.com';

export default defineConfig({
  // ─── Directorio de tests ──────────────────────────────────────────────────
  testDir: './tests',
  testMatch: '**/*.spec.ts',

  // ─── Paralelismo ──────────────────────────────────────────────────────────
  // En CI: deshabilitar para estabilidad; localmente: máximo paralelismo
  fullyParallel: !isCI,
  workers: isCI ? 2 : undefined, // undefined = auto (por defecto usa la mitad de CPUs)

  // ─── Reintentos ───────────────────────────────────────────────────────────
  retries: isCI ? 2 : 0,

  // ─── Timeouts ─────────────────────────────────────────────────────────────
  timeout: 60_000,          // Timeout por test
  expect: {
    timeout: 10_000,        // Timeout para aserciones
    toHaveScreenshot: {
      maxDiffPixels: 100,
    },
  },

  // ─── Reportes ─────────────────────────────────────────────────────────────
  reporter: [
    ['list'],                               // Consola durante ejecución
    ['html', {
      outputFolder: 'playwright-report',
      open: isCI ? 'never' : 'on-failure',  // Abrir reporte automáticamente si hay fallos
    }],
    ...(isCI ? [['github'] as ['github']] : []),  // Anotaciones de GitHub Actions en CI
  ],

  // ─── Configuración global de todos los proyectos ──────────────────────────
  use: {
    baseURL: BASE_URL,

    // Trazas: capturar solo al reintentar (ahorra espacio en CI)
    trace: isCI ? 'on-first-retry' : 'retain-on-failure',

    // Screenshots: solo al fallar
    screenshot: 'only-on-failure',

    // Videos: solo al reintentar
    video: isCI ? 'on-first-retry' : 'off',

    // Ignorar errores de certificado HTTPS (útil para entornos de QA)
    ignoreHTTPSErrors: true,

    // Viewport estándar
    viewport: { width: 1280, height: 720 },

    // Cabeceras HTTP adicionales (e.g., bypass de WAF en QA)
    extraHTTPHeaders: {
      'x-automation-origin': 'playwright',
    },
  },

  // ─── Proyectos ────────────────────────────────────────────────────────────
  projects: [
    // ── UI: Chromium (principal)
    {
      name: 'chromium-ui',
      grep: /@ui|@smoke|@regression/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: BASE_URL,
      },
    },

    // ── UI: Firefox
    {
      name: 'firefox-ui',
      grep: /@ui|@smoke/,
      use: {
        ...devices['Desktop Firefox'],
        baseURL: BASE_URL,
      },
    },

    // ── UI: WebKit (Safari)
    {
      name: 'webkit-ui',
      grep: /@ui|@smoke/,
      use: {
        ...devices['Desktop Safari'],
        baseURL: BASE_URL,
      },
    },

    // ── UI: Mobile Chrome (responsive)
    {
      name: 'mobile-chrome',
      grep: /@mobile/,
      use: {
        ...devices['Pixel 7'],
        baseURL: BASE_URL,
      },
    },

    // ── API: Proyecto sin navegador (más rápido para pruebas REST)
    {
      name: 'api',
      grep: /@api/,
      use: {
        baseURL: API_BASE_URL,
        // No necesita contexto de navegador
        browserName: 'chromium',
        channel: undefined,
        headless: true,
      },
      testDir: './tests/api',
    },
  ],

  // ─── Carpeta de resultados ─────────────────────────────────────────────────
  outputDir: 'test-results',

  // ─── Setup / Teardown Global ───────────────────────────────────────────────
  // globalSetup: './src/fixtures/global-setup.ts',
  // globalTeardown: './src/fixtures/global-teardown.ts',
});
