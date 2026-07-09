import { type APIResponse } from '@playwright/test';
import { ApiClient } from '../ApiClient';
import type { User, CreateUserPayload } from '../../types/api.types';

/**
 * UsersApi — Endpoint-specific helper para el recurso /users.
 *
 * Encapsula todos los requests relacionados con usuarios,
 * proporcionando una API de alto nivel para los tests.
 *
 * @example
 * const usersApi = new UsersApi(apiClient);
 * const user = await usersApi.getUserById(1);
 */
export class UsersApi {
  private readonly client: ApiClient;
  private readonly basePath = '/users';

  constructor(client: ApiClient) {
    this.client = client;
  }

  // ─── CRUD Operations ────────────────────────────────────────────────────

  /**
   * GET /users — Obtiene la lista completa de usuarios.
   */
  async getAll(): Promise<APIResponse> {
    return this.client.get(this.basePath);
  }

  /**
   * GET /users/:id — Obtiene un usuario por ID.
   *
   * @param id - ID del usuario
   */
  async getById(id: number): Promise<APIResponse> {
    return this.client.get(`${this.basePath}/${id}`);
  }

  /**
   * POST /users — Crea un nuevo usuario.
   *
   * @param payload - Datos del usuario a crear
   */
  async create(payload: CreateUserPayload): Promise<APIResponse> {
    return this.client.post(this.basePath, payload);
  }

  /**
   * PUT /users/:id — Actualiza completamente un usuario.
   *
   * @param id - ID del usuario
   * @param payload - Datos actualizados
   */
  async update(id: number, payload: User): Promise<APIResponse> {
    return this.client.put(`${this.basePath}/${id}`, payload);
  }

  /**
   * PATCH /users/:id — Actualiza parcialmente un usuario.
   *
   * @param id - ID del usuario
   * @param payload - Campos a actualizar
   */
  async partialUpdate(id: number, payload: Partial<User>): Promise<APIResponse> {
    return this.client.patch(`${this.basePath}/${id}`, payload);
  }

  /**
   * DELETE /users/:id — Elimina un usuario.
   *
   * @param id - ID del usuario
   */
  async remove(id: number): Promise<APIResponse> {
    return this.client.delete(`${this.basePath}/${id}`);
  }

  // ─── Helpers de Alto Nivel ────────────────────────────────────────────────

  /**
   * Obtiene y parsea un usuario directamente como objeto tipado.
   * Verifica que el status sea 200 antes de retornar.
   *
   * @param id - ID del usuario
   */
  async getUserById(id: number): Promise<User> {
    const response = await this.getById(id);
    await this.client.assertStatus(response, 200);
    return this.client.getBody<User>(response);
  }

  /**
   * Obtiene y parsea la lista de usuarios.
   */
  async getAllUsers(): Promise<User[]> {
    const response = await this.getAll();
    await this.client.assertStatus(response, 200);
    return this.client.getBody<User[]>(response);
  }
}
