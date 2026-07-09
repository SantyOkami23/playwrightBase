/**
 * Tipos para las respuestas de la API REST.
 * Usados en los helpers de API y en los tests.
 */

// ─── Entidad: Usuario ──────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  address?: Address;
  phone?: string;
  website?: string;
  company?: Company;
}

export interface Address {
  street: string;
  suite: string;
  city: string;
  zipcode: string;
  geo: GeoCoordinates;
}

export interface GeoCoordinates {
  lat: string;
  lng: string;
}

export interface Company {
  name: string;
  catchPhrase: string;
  bs: string;
}

export type CreateUserPayload = Omit<User, 'id'>;

// ─── Entidad: Post ────────────────────────────────────────────────────────

export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export type CreatePostPayload = Omit<Post, 'id'>;

// ─── Respuestas Genéricas ────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiErrorResponse {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

// ─── Opciones de Request ──────────────────────────────────────────────────

export interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  timeout?: number;
}
