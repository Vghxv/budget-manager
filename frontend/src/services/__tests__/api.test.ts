import { describe, it, expect, vi, beforeEach } from 'vitest';
import { server } from '../../test/server';
import { http, HttpResponse } from 'msw';
import { userApi, tagApi, tagTemplateApi, transactionApi, sourceApi, favoriteApi, reportsApi, adminApi, setAuthToken, setOnUnauthorized } from '../api';
import { mockUser, mockTag, mockTransaction, mockSource } from '../../test/mocks';

describe('API Services', () => {
  beforeEach(() => {
    setAuthToken('mock_token_1_1234567890');
  });

  describe('userApi', () => {
    it('logs in successfully', async () => {
      const result = await userApi.login({
        username: 'developer',
        password: 'developer123',
      });

      expect(result.user).toBeDefined();
      expect(result.token).toBeDefined();
    });

    it('handles login error', async () => {
      await expect(
        userApi.login({
          username: 'wrong',
          password: 'wrong',
        })
      ).rejects.toThrow();
    });

    it('registers successfully', async () => {
      const result = await userApi.register({
        username: 'newuser',
        email: 'newuser@example.com',
        password: 'password123',
      });

      expect(result.username).toBe('newuser');
      expect(result.email).toBe('newuser@example.com');
    });

    it('gets user profile', async () => {
      const result = await userApi.getProfile(1);
      expect(result.id).toBe(1);
    });

    it('updates user profile', async () => {
      const result = await userApi.updateProfile(1, {
        username: 'updateduser',
      });
      expect(result.username).toBe('updateduser');
    });
  });

  describe('tagApi', () => {
    it('gets all tags', async () => {
      const result = await tagApi.getAll(1);
      expect(Array.isArray(result)).toBe(true);
    });

    it('gets tag by id', async () => {
      const result = await tagApi.getById(1, 1);
      expect(result.id).toBe(1);
    });

    it('creates tag', async () => {
      const result = await tagApi.create(1, {
        name: 'New Tag',
        type: 'EXPENSE',
        color: '#f97316',
        icon: '🛒',
      });
      expect(result.name).toBe('New Tag');
    });

    it('updates tag', async () => {
      const result = await tagApi.update(1, 1, {
        name: 'Updated Tag',
      });
      expect(result.name).toBe('Updated Tag');
    });

    it('deletes tag', async () => {
      await expect(tagApi.delete(1, 1)).resolves.not.toThrow();
    });
  });

  describe('tagTemplateApi', () => {
    it('gets all tag templates', async () => {
      const result = await tagTemplateApi.getAll();
      expect(Array.isArray(result)).toBe(true);
    });

    it('gets tag templates by type', async () => {
      const result = await tagTemplateApi.getByType('EXPENSE');
      expect(Array.isArray(result)).toBe(true);
      result.forEach(template => {
        expect(template.type).toBe('EXPENSE');
      });
    });

    it('gets tag templates by INCOME type', async () => {
      const result = await tagTemplateApi.getByType('INCOME');
      expect(Array.isArray(result)).toBe(true);
      result.forEach(template => {
        expect(template.type).toBe('INCOME');
      });
    });
  });

  describe('transactionApi', () => {
    it('gets all transactions', async () => {
      const result = await transactionApi.getAll(1);
      expect(Array.isArray(result)).toBe(true);
    });

    it('gets all transactions with filters', async () => {
      const result = await transactionApi.getAll(1, {
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        tagIds: [1, 2],
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it('gets transaction by id', async () => {
      const result = await transactionApi.getById(1);
      expect(result.id).toBe(1);
    });

    it('creates transaction', async () => {
      const result = await transactionApi.create({
        tagIds: [1],
        sourceId: 1,
        amount: 100,
        title: 'Test Transaction',
        description: 'Test',
        date: new Date().toISOString(),
        type: 'EXPENSE',
      });
      expect(result.title).toBe('Test Transaction');
    });

    it('updates transaction', async () => {
      const result = await transactionApi.update(1, {
        title: 'Updated Transaction',
      });
      expect(result.title).toBe('Updated Transaction');
    });

    it('deletes transaction', async () => {
      await expect(transactionApi.delete(1)).resolves.not.toThrow();
    });
  });

  describe('sourceApi', () => {
    it('gets all sources', async () => {
      const result = await sourceApi.getAll(1);
      expect(Array.isArray(result)).toBe(true);
    });

    it('gets source by id', async () => {
      const result = await sourceApi.getById(1);
      expect(result.id).toBe(1);
    });

    it('creates source', async () => {
      const result = await sourceApi.create(1, {
        name: 'New Source',
        icon: '💳',
        color: '#3b82f6',
      });
      expect(result.name).toBe('New Source');
    });

    it('updates source', async () => {
      const result = await sourceApi.update(1, {
        name: 'Updated Source',
      });
      expect(result.name).toBe('Updated Source');
    });

    it('deletes source', async () => {
      await expect(sourceApi.delete(1)).resolves.not.toThrow();
    });
  });

  describe('favoriteApi', () => {
    it('gets all favorites', async () => {
      const result = await favoriteApi.getAll(1);
      expect(Array.isArray(result)).toBe(true);
    });

    it('adds favorite', async () => {
      const result = await favoriteApi.add(1, 1);
      expect(result).toBeDefined();
    });

    it('removes favorite', async () => {
      await expect(favoriteApi.remove(1, 1)).resolves.not.toThrow();
    });
  });

  describe('reportsApi', () => {
    it('gets monthly spending', async () => {
      const result = await reportsApi.getMonthlySpending(1, '2025-11');
      expect(Array.isArray(result)).toBe(true);
    });

    it('gets spending by source', async () => {
      const result = await reportsApi.getSpendingBySource(1, '2025-11');
      expect(Array.isArray(result)).toBe(true);
    });

    it('gets spending trends', async () => {
      const result = await reportsApi.getSpendingTrends(1, 6);
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('adminApi', () => {
    beforeEach(() => {
      // Use admin token (user with role 0, id: 0)
      setAuthToken('mock_token_0_1234567890');
    });

    it('gets all users', async () => {
      const result = await adminApi.getAllUsers();
      expect(Array.isArray(result)).toBe(true);
    });

    it('gets user by id', async () => {
      const result = await adminApi.getUserById(1);
      expect(result.id).toBe(1);
    });

    it('updates user', async () => {
      const result = await adminApi.updateUser(1, {
        username: 'updateduser',
      });
      expect(result.username).toBe('updateduser');
    });

    it('updates user role', async () => {
      const result = await adminApi.updateUserRole(1, 0);
      expect(result).toBeDefined();
    });

    it('deletes user', async () => {
      await expect(adminApi.deleteUser(1)).resolves.not.toThrow();
    });

    it('gets all tags', async () => {
      const result = await adminApi.getAllTags();
      expect(Array.isArray(result)).toBe(true);
    });

    it('gets tag by id', async () => {
      const result = await adminApi.getTagById(1);
      expect(result.id).toBe(1);
    });

    it('updates tag', async () => {
      const result = await adminApi.updateTag(1, {
        name: 'Updated Tag',
      });
      expect(result.name).toBe('Updated Tag');
    });

    it('deletes tag', async () => {
      await expect(adminApi.deleteTag(1)).resolves.not.toThrow();
    });

    it('gets all sources', async () => {
      const result = await adminApi.getAllSources();
      expect(Array.isArray(result)).toBe(true);
    });

    it('gets source by id', async () => {
      const result = await adminApi.getSourceById(1);
      expect(result.id).toBe(1);
    });

    it('updates source', async () => {
      const result = await adminApi.updateSource(1, {
        name: 'Updated Source',
      });
      expect(result.name).toBe('Updated Source');
    });

    it('deletes source', async () => {
      await expect(adminApi.deleteSource(1)).resolves.not.toThrow();
    });

    it('gets all transactions', async () => {
      const result = await adminApi.getAllTransactions();
      expect(Array.isArray(result)).toBe(true);
    });

    it('gets transaction by id', async () => {
      const result = await adminApi.getTransactionById(1);
      expect(result.id).toBe(1);
    });

    it('updates transaction', async () => {
      const result = await adminApi.updateTransaction(1, {
        title: 'Updated Transaction',
      });
      expect(result.title).toBe('Updated Transaction');
    });

    it('deletes transaction', async () => {
      await expect(adminApi.deleteTransaction(1)).resolves.not.toThrow();
    });
  });

  describe('setAuthToken', () => {
    it('sets auth token', () => {
      expect(() => setAuthToken('test_token')).not.toThrow();
    });

    it('clears auth token when set to null', () => {
      expect(() => setAuthToken(null)).not.toThrow();
    });
  });

  describe('API interceptor', () => {
    it('allows setting and clearing unauthorized callback', () => {
      const callback = vi.fn();
      setOnUnauthorized(callback);
      setOnUnauthorized(null);
      
      // Should not throw
      expect(() => setOnUnauthorized(null)).not.toThrow();
    });

    it('setOnUnauthorized function exists and can be called', () => {
      expect(typeof setOnUnauthorized).toBe('function');
      expect(() => setOnUnauthorized(vi.fn())).not.toThrow();
      expect(() => setOnUnauthorized(null)).not.toThrow();
    });

    // Note: The actual interceptor behavior is tested in integration tests
    // because the mock axios in test setup doesn't use interceptors
    // The interceptor is set up on the real axios instance and works in production
  });

  describe('userApi error handling', () => {
    it('handles 404 error when getting profile', async () => {
      server.use(
        http.get('http://localhost:8080/api/users/999', () => {
          return HttpResponse.json({ message: 'User not found' }, { status: 404 });
        })
      );

      await expect(userApi.getProfile(999)).rejects.toThrow();
    });

    it('handles 403 error when updating profile', async () => {
      server.use(
        http.put('http://localhost:8080/api/users/999', () => {
          return HttpResponse.json({ message: 'Unauthorized' }, { status: 403 });
        })
      );

      await expect(userApi.updateProfile(999, { username: 'test' })).rejects.toThrow();
    });

    it('handles network error during registration', async () => {
      server.use(
        http.post('http://localhost:8080/api/users', () => {
          return HttpResponse.error();
        })
      );

      await expect(
        userApi.register({
          username: 'test',
          email: 'test@example.com',
          password: 'password',
        })
      ).rejects.toThrow();
    });
  });

  describe('tagApi error handling', () => {
    it('handles 404 error when getting tag by id', async () => {
      server.use(
        http.get('http://localhost:8080/api/users/1/tags/999', () => {
          return HttpResponse.json({ message: 'Tag not found' }, { status: 404 });
        })
      );

      await expect(tagApi.getById(1, 999)).rejects.toThrow();
    });

    it('handles 403 error when creating tag', async () => {
      server.use(
        http.post('http://localhost:8080/api/users/999/tags', () => {
          return HttpResponse.json({ message: 'Unauthorized' }, { status: 403 });
        })
      );

      await expect(
        tagApi.create(999, {
          name: 'Test',
          type: 'EXPENSE',
          color: '#f97316',
          icon: '🛒',
        })
      ).rejects.toThrow();
    });

    it('handles error when updating non-existent tag', async () => {
      server.use(
        http.put('http://localhost:8080/api/users/1/tags/999', () => {
          return HttpResponse.json({ message: 'Tag not found' }, { status: 404 });
        })
      );

      await expect(tagApi.update(1, 999, { name: 'Updated' })).rejects.toThrow();
    });

    it('handles error when deleting non-existent tag', async () => {
      server.use(
        http.delete('http://localhost:8080/api/users/1/tags/999', () => {
          return HttpResponse.json({ message: 'Tag not found' }, { status: 404 });
        })
      );

      await expect(tagApi.delete(1, 999)).rejects.toThrow();
    });
  });

  describe('transactionApi error handling and edge cases', () => {
    it('handles 404 error when getting transaction by id', async () => {
      server.use(
        http.get('http://localhost:8080/api/transactions/999', () => {
          return HttpResponse.json({ message: 'Transaction not found' }, { status: 404 });
        })
      );

      await expect(transactionApi.getById(999)).rejects.toThrow();
    });

    it('handles error when creating transaction with invalid data', async () => {
      server.use(
        http.post('http://localhost:8080/api/transactions', () => {
          return HttpResponse.json({ message: 'Validation error' }, { status: 400 });
        })
      );

      await expect(
        transactionApi.create({
          tagIds: [],
          sourceId: 1,
          amount: -100,
          title: '',
          description: '',
          date: new Date().toISOString(),
          type: 'EXPENSE',
        })
      ).rejects.toThrow();
    });

    it('handles transactions with empty tagIds filter', async () => {
      const result = await transactionApi.getAll(1, {
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        tagIds: [],
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it('handles transactions with only startDate filter', async () => {
      const result = await transactionApi.getAll(1, {
        startDate: '2024-01-01',
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it('handles transactions with only endDate filter', async () => {
      const result = await transactionApi.getAll(1, {
        endDate: '2024-12-31',
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it('handles error when updating non-existent transaction', async () => {
      server.use(
        http.put('http://localhost:8080/api/transactions/999', () => {
          return HttpResponse.json({ message: 'Transaction not found' }, { status: 404 });
        })
      );

      await expect(transactionApi.update(999, { title: 'Updated' })).rejects.toThrow();
    });

    it('handles error when deleting non-existent transaction', async () => {
      server.use(
        http.delete('http://localhost:8080/api/transactions/999', () => {
          return HttpResponse.json({ message: 'Transaction not found' }, { status: 404 });
        })
      );

      await expect(transactionApi.delete(999)).rejects.toThrow();
    });
  });

  describe('sourceApi error handling', () => {
    it('handles 404 error when getting source by id', async () => {
      server.use(
        http.get('http://localhost:8080/api/sources/999', () => {
          return HttpResponse.json({ message: 'Source not found' }, { status: 404 });
        })
      );

      await expect(sourceApi.getById(999)).rejects.toThrow();
    });

    it('handles error when creating source with invalid data', async () => {
      server.use(
        http.post('http://localhost:8080/api/sources', () => {
          return HttpResponse.json({ message: 'Validation error' }, { status: 400 });
        })
      );

      await expect(
        sourceApi.create(1, {
          name: '',
          icon: '💳',
          color: '#3b82f6',
        })
      ).rejects.toThrow();
    });

    it('handles error when updating non-existent source', async () => {
      server.use(
        http.put('http://localhost:8080/api/sources/999', () => {
          return HttpResponse.json({ message: 'Source not found' }, { status: 404 });
        })
      );

      await expect(sourceApi.update(999, { name: 'Updated' })).rejects.toThrow();
    });

    it('handles error when deleting non-existent source', async () => {
      server.use(
        http.delete('http://localhost:8080/api/sources/999', () => {
          return HttpResponse.json({ message: 'Source not found' }, { status: 404 });
        })
      );

      await expect(sourceApi.delete(999)).rejects.toThrow();
    });
  });

  describe('favoriteApi error handling', () => {
    it('handles error when adding favorite for non-existent tag', async () => {
      server.use(
        http.post('http://localhost:8080/api/users/1/favorites/999', () => {
          return HttpResponse.json({ message: 'Tag not found' }, { status: 404 });
        })
      );

      await expect(favoriteApi.add(1, 999)).rejects.toThrow();
    });

    it('handles error when removing favorite', async () => {
      server.use(
        http.delete('http://localhost:8080/api/users/1/favorites/999', () => {
          return HttpResponse.json({ message: 'Not found' }, { status: 404 });
        })
      );

      await expect(favoriteApi.remove(1, 999)).rejects.toThrow();
    });
  });

  describe('reportsApi error handling', () => {
    it('handles error when getting monthly spending with invalid month', async () => {
      server.use(
        http.get('http://localhost:8080/api/reports/monthly-spending', () => {
          return HttpResponse.json({ message: 'Month parameter is required' }, { status: 400 });
        })
      );

      await expect(reportsApi.getMonthlySpending(1, '')).rejects.toThrow();
    });

    it('handles error when getting spending by source', async () => {
      server.use(
        http.get('http://localhost:8080/api/reports/spending-by-source', () => {
          return HttpResponse.json({ message: 'Month parameter is required' }, { status: 400 });
        })
      );

      await expect(reportsApi.getSpendingBySource(1, '')).rejects.toThrow();
    });

    it('handles different month formats for spending trends', async () => {
      const result = await reportsApi.getSpendingTrends(1, 3);
      expect(Array.isArray(result)).toBe(true);
    });

    it('handles spending trends with custom months parameter', async () => {
      const result = await reportsApi.getSpendingTrends(1, 12);
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('adminApi error handling', () => {
    beforeEach(() => {
      setAuthToken('mock_token_0_1234567890');
    });

    it('handles 403 error when non-admin tries to access admin endpoints', async () => {
      setAuthToken('mock_token_1_1234567890');
      
      server.use(
        http.get('http://localhost:8080/api/admin/users', () => {
          return HttpResponse.json({ message: 'Forbidden' }, { status: 403 });
        })
      );

      await expect(adminApi.getAllUsers()).rejects.toThrow();
    });

    it('handles 404 error when getting non-existent user', async () => {
      server.use(
        http.get('http://localhost:8080/api/admin/users/999', () => {
          return HttpResponse.json({ message: 'User not found' }, { status: 404 });
        })
      );

      await expect(adminApi.getUserById(999)).rejects.toThrow();
    });

    it('handles error when updating non-existent user', async () => {
      server.use(
        http.put('http://localhost:8080/api/admin/users/999', () => {
          return HttpResponse.json({ message: 'User not found' }, { status: 404 });
        })
      );

      await expect(adminApi.updateUser(999, { username: 'test' })).rejects.toThrow();
    });

    it('handles error when updating user role for non-existent user', async () => {
      server.use(
        http.put('http://localhost:8080/api/admin/users/999/role', () => {
          return HttpResponse.json({ message: 'User not found' }, { status: 404 });
        })
      );

      await expect(adminApi.updateUserRole(999, 0)).rejects.toThrow();
    });

    it('handles error when deleting non-existent user', async () => {
      server.use(
        http.delete('http://localhost:8080/api/admin/users/999', () => {
          return HttpResponse.json({ message: 'User not found' }, { status: 404 });
        })
      );

      await expect(adminApi.deleteUser(999)).rejects.toThrow();
    });

    it('handles error when getting non-existent tag', async () => {
      server.use(
        http.get('http://localhost:8080/api/admin/tags/999', () => {
          return HttpResponse.json({ message: 'Tag not found' }, { status: 404 });
        })
      );

      await expect(adminApi.getTagById(999)).rejects.toThrow();
    });

    it('handles error when getting non-existent source', async () => {
      server.use(
        http.get('http://localhost:8080/api/admin/sources/999', () => {
          return HttpResponse.json({ message: 'Source not found' }, { status: 404 });
        })
      );

      await expect(adminApi.getSourceById(999)).rejects.toThrow();
    });

    it('handles error when getting non-existent transaction', async () => {
      server.use(
        http.get('http://localhost:8080/api/admin/transactions/999', () => {
          return HttpResponse.json({ message: 'Transaction not found' }, { status: 404 });
        })
      );

      await expect(adminApi.getTransactionById(999)).rejects.toThrow();
    });
  });
});

