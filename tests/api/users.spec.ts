import { test, expect } from '../../src/fixtures';
import type { User, CreateUserPayload } from '../../src/types/api.types';
import { uniqueString, uniqueEmail } from '../../src/utils/data-helpers';

/**
 * Suite: Users API
 *
 * Valida los endpoints del recurso /users de JSONPlaceholder.
 * Tags: @api @smoke @regression
 *
 * API bajo prueba: https://jsonplaceholder.typicode.com/users
 * Documentación: https://jsonplaceholder.typicode.com/
 */
test.describe('Users API @api', () => {

  // ─────────────────────────────────────────────────────────────────────────
  // GET /users — Lista de usuarios
  // ─────────────────────────────────────────────────────────────────────────

  test.describe('GET /users', () => {

    test(
      'should return 200 and a list of users @smoke',
      async ({ usersApi, apiClient }) => {
        // Act
        const response = await usersApi.getAll();

        // Assert — Status
        await apiClient.assertStatus(response, 200);

        // Assert — Content-Type
        await apiClient.assertJsonContentType(response);

        // Assert — Body
        const users = await apiClient.getBody<User[]>(response);
        expect(Array.isArray(users)).toBe(true);
        expect(users.length).toBeGreaterThan(0);
      },
    );

    test(
      'should return users with required fields @regression',
      async ({ usersApi, apiClient }) => {
        const response = await usersApi.getAll();
        const users = await apiClient.getBody<User[]>(response);

        // Verificar que cada usuario tiene las propiedades obligatorias
        for (const user of users) {
          expect(user).toHaveProperty('id');
          expect(user).toHaveProperty('name');
          expect(user).toHaveProperty('email');
          expect(user).toHaveProperty('username');
          expect(typeof user.id).toBe('number');
          expect(typeof user.name).toBe('string');
          expect(user.name.length).toBeGreaterThan(0);
        }
      },
    );

    test(
      'should return exactly 10 users (JSONPlaceholder default) @regression',
      async ({ usersApi }) => {
        const users = await usersApi.getAllUsers();
        expect(users).toHaveLength(10);
      },
    );
  });

  // ─────────────────────────────────────────────────────────────────────────
  // GET /users/:id — Usuario por ID
  // ─────────────────────────────────────────────────────────────────────────

  test.describe('GET /users/:id', () => {

    test(
      'should return 200 and a single user for valid ID @smoke',
      async ({ usersApi, apiClient }) => {
        // Act
        const response = await usersApi.getById(1);

        // Assert — Status
        await apiClient.assertStatus(response, 200);

        // Assert — Body parcial
        await apiClient.assertBodyContains<User>(response, {
          id: 1,
          name: 'Leanne Graham',
          username: 'Bret',
          email: 'Sincere@april.biz',
        });
      },
    );

    test(
      'should return all address fields for user 1 @regression',
      async ({ usersApi }) => {
        const user = await usersApi.getUserById(1);

        // Verificar estructura anidada
        expect(user.address).toBeDefined();
        expect(user.address?.city).toBeTruthy();
        expect(user.address?.geo?.lat).toBeDefined();
        expect(user.address?.geo?.lng).toBeDefined();
      },
    );

    test(
      'should return 404 for non-existent user @regression',
      async ({ usersApi, apiClient }) => {
        const response = await usersApi.getById(9999);

        // JSONPlaceholder retorna 404 para IDs que no existen
        await apiClient.assertStatus(response, 404);
      },
    );

    test(
      'should return consistent data for multiple requests (idempotency) @regression',
      async ({ usersApi }) => {
        // Verificar que dos GETs consecutivos retornan el mismo resultado
        const [user1, user2] = await Promise.all([
          usersApi.getUserById(1),
          usersApi.getUserById(1),
        ]);

        expect(user1).toEqual(user2);
      },
    );
  });

  // ─────────────────────────────────────────────────────────────────────────
  // POST /users — Crear usuario
  // ─────────────────────────────────────────────────────────────────────────

  test.describe('POST /users', () => {

    test(
      'should return 201 and the created user @smoke',
      async ({ usersApi, apiClient }) => {
        // Arrange — Payload con datos únicos para evitar colisiones
        const payload: CreateUserPayload = {
          name: uniqueString('Test User'),
          username: uniqueString('testuser'),
          email: uniqueEmail(),
          phone: '555-1234',
          website: 'test.example.com',
          company: {
            name: 'Test Corp',
            catchPhrase: 'Testing excellence',
            bs: 'qa automation',
          },
        };

        // Act
        const response = await usersApi.create(payload);

        // Assert — Status (JSONPlaceholder usa 201 para POST)
        await apiClient.assertStatus(response, 201);

        // Assert — Body contiene los datos enviados y tiene ID asignado
        const createdUser = await apiClient.getBody<User>(response);
        expect(createdUser.id).toBeDefined();
        expect(createdUser.id).toBeGreaterThan(0);
        expect(createdUser.name).toBe(payload.name);
        expect(createdUser.email).toBe(payload.email);
        expect(createdUser.username).toBe(payload.username);
      },
    );

    test(
      'should echo back all provided fields in the response @regression',
      async ({ usersApi, apiClient }) => {
        const payload: CreateUserPayload = {
          name: 'John Doe Test',
          username: 'johndoe_auto',
          email: 'john.doe@automation.test',
        };

        const response = await usersApi.create(payload);
        await apiClient.assertBodyContains<User>(response, payload);
      },
    );
  });

  // ─────────────────────────────────────────────────────────────────────────
  // PUT /users/:id — Actualización completa
  // ─────────────────────────────────────────────────────────────────────────

  test.describe('PUT /users/:id', () => {

    test(
      'should return 200 and updated user data @regression',
      async ({ usersApi, apiClient }) => {
        const updatedUser: User = {
          id: 1,
          name: 'Updated Name',
          username: 'updated_user',
          email: 'updated@test.com',
        };

        const response = await usersApi.update(1, updatedUser);

        await apiClient.assertStatus(response, 200);
        await apiClient.assertBodyContains<User>(response, {
          name: 'Updated Name',
          email: 'updated@test.com',
        });
      },
    );
  });

  // ─────────────────────────────────────────────────────────────────────────
  // PATCH /users/:id — Actualización parcial
  // ─────────────────────────────────────────────────────────────────────────

  test.describe('PATCH /users/:id', () => {

    test(
      'should return 200 when patching a single field @regression',
      async ({ usersApi, apiClient }) => {
        const response = await usersApi.partialUpdate(1, {
          name: 'Partially Updated Name',
        });

        await apiClient.assertStatus(response, 200);

        const body = await apiClient.getBody<User>(response);
        expect(body.name).toBe('Partially Updated Name');
      },
    );
  });

  // ─────────────────────────────────────────────────────────────────────────
  // DELETE /users/:id
  // ─────────────────────────────────────────────────────────────────────────

  test.describe('DELETE /users/:id', () => {

    test(
      'should return 200 when deleting an existing user @regression',
      async ({ usersApi, apiClient }) => {
        const response = await usersApi.remove(1);

        // JSONPlaceholder retorna 200 (no 204) para DELETE
        await apiClient.assertStatus(response, 200);
      },
    );
  });
});
