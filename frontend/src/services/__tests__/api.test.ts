import { describe, it, expect, vi, beforeEach } from 'vitest';
import { server } from '../../test/server';
import { http, HttpResponse } from 'msw';
import { userApi, tagApi, transactionApi, sourceApi, favoriteApi, reportsApi, setAuthToken, setOnUnauthorized } from '../api';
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

  describe('transactionApi', () => {
    it('gets all transactions', async () => {
      const result = await transactionApi.getAll(1);
      expect(Array.isArray(result)).toBe(true);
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
});

