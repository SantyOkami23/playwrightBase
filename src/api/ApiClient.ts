import { type APIRequestContext, type APIResponse, expect } from '@playwright/test';
import { logger } from '../utils/logger';
import { getEnv } from '../utils/env';
import type { RequestOptions } from '../types/api.types';

/**
 * ApiClient — Wrapper genérico sobre el APIRequestContext de Playwright.
 *
 * Centraliza:
 * - URL base de la API
 * - Cabeceras de autenticación y comunes
 * - Logging de requests y responses
 * - Manejo de errores consistente
 * - Helpers para validación de respuestas
 *
 * @example
 * // Usando dentro de un fixture personalizado:
 * const client = new ApiClient(request);
 * const response = await client.get('/users/1');
 * await client.assertStatus(response, 200);
 */
export class ApiClient {
  private readonly request: APIRequestContext;
  private readonly baseUrl: string;
  private readonly defaultHeaders: Record<string, string>;

  constructor(request: APIRequestContext, baseUrl?: string) {
    this.request = request;
    this.baseUrl = baseUrl ?? getEnv('API_BASE_URL');
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'x-automation-origin': 'playwright',
      // Descomentar si tu API requiere API Key:
      // Authorization: `Bearer ${getEnv('API_KEY')}`,
    };
  }

  // ─── Helpers Privados ────────────────────────────────────────────────────

  private buildUrl(endpoint: string): string {
    // Evitar doble slash si endpoint ya comienza con /
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${this.baseUrl}${cleanEndpoint}`;
  }

  private buildHeaders(extraHeaders?: Record<string, string>): Record<string, string> {
    return { ...this.defaultHeaders, ...extraHeaders };
  }

  private buildParams(
    params?: Record<string, string | number | boolean>,
  ): Record<string, string> | undefined {
    if (!params) return undefined;
    return Object.fromEntries(
      Object.entries(params).map(([k, v]) => [k, String(v)]),
    );
  }

  private async logResponse(
    method: string,
    url: string,
    response: APIResponse,
    startTime: number,
  ): Promise<void> {
    const duration = Date.now() - startTime;
    logger.request(method, url, response.status(), duration);

    if (!response.ok()) {
      const body = await response.text().catch(() => '[unable to read body]');
      logger.warn('ApiClient', `Non-2xx response body: ${body}`);
    }
  }

  // ─── Métodos HTTP Públicos ───────────────────────────────────────────────

  /**
   * Realiza una petición GET.
   *
   * @param endpoint - Ruta relativa (e.g., '/users/1')
   * @param options - Cabeceras y parámetros adicionales
   */
  async get(endpoint: string, options?: RequestOptions): Promise<APIResponse> {
    const url = this.buildUrl(endpoint);
    const start = Date.now();
    logger.debug('ApiClient', `GET ${url}`);

    const response = await this.request.get(url, {
      headers: this.buildHeaders(options?.headers),
      params: this.buildParams(options?.params),
      timeout: options?.timeout ?? 30_000,
    });

    await this.logResponse('GET', url, response, start);
    return response;
  }

  /**
   * Realiza una petición POST con cuerpo JSON.
   *
   * @param endpoint - Ruta relativa
   * @param body - Payload del body como objeto
   * @param options - Cabeceras adicionales
   */
  async post<T extends object>(
    endpoint: string,
    body: T,
    options?: RequestOptions,
  ): Promise<APIResponse> {
    const url = this.buildUrl(endpoint);
    const start = Date.now();
    logger.debug('ApiClient', `POST ${url}`, body);

    const response = await this.request.post(url, {
      headers: this.buildHeaders(options?.headers),
      data: body,
      timeout: options?.timeout ?? 30_000,
    });

    await this.logResponse('POST', url, response, start);
    return response;
  }

  /**
   * Realiza una petición PUT.
   */
  async put<T extends object>(
    endpoint: string,
    body: T,
    options?: RequestOptions,
  ): Promise<APIResponse> {
    const url = this.buildUrl(endpoint);
    const start = Date.now();
    logger.debug('ApiClient', `PUT ${url}`, body);

    const response = await this.request.put(url, {
      headers: this.buildHeaders(options?.headers),
      data: body,
      timeout: options?.timeout ?? 30_000,
    });

    await this.logResponse('PUT', url, response, start);
    return response;
  }

  /**
   * Realiza una petición PATCH.
   */
  async patch<T extends object>(
    endpoint: string,
    body: Partial<T>,
    options?: RequestOptions,
  ): Promise<APIResponse> {
    const url = this.buildUrl(endpoint);
    const start = Date.now();
    logger.debug('ApiClient', `PATCH ${url}`, body);

    const response = await this.request.patch(url, {
      headers: this.buildHeaders(options?.headers),
      data: body,
      timeout: options?.timeout ?? 30_000,
    });

    await this.logResponse('PATCH', url, response, start);
    return response;
  }

  /**
   * Realiza una petición DELETE.
   */
  async delete(endpoint: string, options?: RequestOptions): Promise<APIResponse> {
    const url = this.buildUrl(endpoint);
    const start = Date.now();
    logger.debug('ApiClient', `DELETE ${url}`);

    const response = await this.request.delete(url, {
      headers: this.buildHeaders(options?.headers),
      timeout: options?.timeout ?? 30_000,
    });

    await this.logResponse('DELETE', url, response, start);
    return response;
  }

  // ─── Helpers de Aserciones ───────────────────────────────────────────────

  /**
   * Verifica que el código de estado HTTP sea el esperado.
   *
   * @param response - Objeto APIResponse de Playwright
   * @param expectedStatus - Código HTTP esperado (e.g., 200, 201, 404)
   */
  async assertStatus(response: APIResponse, expectedStatus: number): Promise<void> {
    expect(response.status(), `Expected HTTP ${expectedStatus}`).toBe(expectedStatus);
  }

  /**
   * Parsea el body como JSON y verifica propiedades específicas.
   *
   * @param response - Objeto APIResponse de Playwright
   * @param expectedSubset - Subconjunto de propiedades que debe contener el body
   */
  async assertBodyContains<T extends object>(
    response: APIResponse,
    expectedSubset: Partial<T>,
  ): Promise<T> {
    const body = (await response.json()) as T;
    // Validate each expected key-value pair individually for Node 16 / PW 1.40 compatibility
    for (const [key, value] of Object.entries(expectedSubset)) {
      expect((body as Record<string, unknown>)[key]).toEqual(value);
    }
    return body;
  }

  /**
   * Parsea y retorna el body JSON con tipo.
   */
  async getBody<T>( response: APIResponse): Promise<T> {
    return response.json() as Promise<T>;
  }

  /**
   * Verifica que la cabecera Content-Type sea JSON.
   */
  async assertJsonContentType(response: APIResponse): Promise<void> {
    const contentType = response.headers()['content-type'] ?? '';
    expect(contentType).toContain('application/json');
  }
}
