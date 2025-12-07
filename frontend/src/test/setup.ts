import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll, afterAll, vi } from 'vitest';
import { server } from './server';
import { resetHandlers } from './handlers';

// Mock axios to prevent DataCloneError when serializing interceptors
// We use fetch internally so MSW can intercept requests
vi.mock('axios', async () => {
  // Create a serializable interceptor manager
  class SerializableInterceptorManager {
    handlers: any[] = [];
    
    use(fulfilled?: any, rejected?: any, options?: any) {
      this.handlers.push({ fulfilled, rejected, options });
      return this.handlers.length - 1;
    }
    
    eject(id: number) {
      if (this.handlers[id]) {
        this.handlers[id] = null;
      }
    }
    
    clear() {
      this.handlers = [];
    }
    
    forEach(fn: (handler: any) => void) {
      this.handlers.forEach((handler) => {
        if (handler !== null) {
          fn(handler);
        }
      });
    }
  }

  // Helper to convert fetch response to axios-like response
  const createAxiosResponse = (response: Response, data: any) => ({
    data,
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
    config: {},
  });

  // Helper to make HTTP requests using fetch (MSW can intercept)
  const makeRequest = async (method: string, url: string, config: any = {}) => {
    let fullUrl = config.baseURL ? `${config.baseURL}${url}` : url;
    const headers = new Headers();
    
    // Add common headers from defaults (merge with any existing headers)
    if (config.headers?.common) {
      Object.entries(config.headers.common).forEach(([key, value]) => {
        if (value) {
          headers.set(key, value as string);
        }
      });
    }
    
    // Also check for Authorization header directly in config (for backwards compatibility)
    if (config.headers?.Authorization) {
      headers.set('Authorization', config.headers.Authorization);
    }
    
    // Add any other direct headers from config.headers (but not common)
    if (config.headers) {
      Object.entries(config.headers).forEach(([key, value]) => {
        if (key !== 'common' && key !== 'Authorization' && value) {
          headers.set(key, value as string);
        }
      });
    }

    // Handle query parameters
    if (config.params) {
      const urlObj = new URL(fullUrl);
      Object.entries(config.params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          urlObj.searchParams.append(key, String(value));
        }
      });
      fullUrl = urlObj.toString();
    }

    const fetchConfig: RequestInit = {
      method,
      headers,
    };

    if (config.data !== undefined && config.data !== null && (method !== 'GET' && method !== 'DELETE')) {
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      fetchConfig.body = JSON.stringify(config.data);
    }

    try {
      const response = await fetch(fullUrl, fetchConfig);
      
      // Handle error status codes
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        const error = new Error(errorData.message || `Request failed with status ${response.status}`);
        (error as any).response = {
          data: errorData,
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        };
        throw error;
      }

      // Parse response - handle empty responses
      let data;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const text = await response.text();
        data = text ? JSON.parse(text) : {};
      } else {
        data = await response.text().catch(() => ({}));
      }

      return createAxiosResponse(response, data);
    } catch (error: any) {
      // If it's already an axios-like error, rethrow it
      if (error.response) {
        throw error;
      }
      // Otherwise create a proper error
      throw new Error(error.message || 'Network error');
    }
  };

  const createAxiosInstance = (config: any = {}) => {
    const defaults = {
      headers: {
        common: config.headers?.common || {},
      },
      baseURL: config.baseURL || '',
    };

    // Helper to merge configs properly, especially headers
    const mergeConfig = (baseConfig: any, requestConfig: any = {}) => {
      const merged = { ...baseConfig, ...requestConfig };
      // Properly merge headers - always preserve baseConfig headers structure
      merged.headers = {
        ...baseConfig.headers,
        ...(requestConfig.headers || {}),
        // Merge common headers - this is critical for Authorization
        common: {
          ...(baseConfig.headers?.common || {}),
          ...(requestConfig.headers?.common || {}),
        },
      };
      // Preserve data if it exists in requestConfig
      if (requestConfig.data !== undefined) {
        merged.data = requestConfig.data;
      }
      return merged;
    };

    const instance = {
      defaults,
      interceptors: {
        request: new SerializableInterceptorManager(),
        response: new SerializableInterceptorManager(),
      },
      get: (url: string, requestConfig?: any) => 
        makeRequest('GET', url, mergeConfig(instance.defaults, requestConfig)),
      post: (url: string, data?: any, requestConfig?: any) => 
        makeRequest('POST', url, mergeConfig(instance.defaults, { ...requestConfig, data })),
      put: (url: string, data?: any, requestConfig?: any) => 
        makeRequest('PUT', url, mergeConfig(instance.defaults, { ...requestConfig, data })),
      delete: (url: string, requestConfig?: any) => 
        makeRequest('DELETE', url, mergeConfig(instance.defaults, requestConfig)),
      patch: (url: string, data?: any, requestConfig?: any) => 
        makeRequest('PATCH', url, mergeConfig(instance.defaults, { ...requestConfig, data })),
    };

    return instance;
  };

  const mockAxios = {
    create: createAxiosInstance,
    get: (url: string, config?: any) => makeRequest('GET', url, config),
    post: (url: string, data?: any, config?: any) => makeRequest('POST', url, { ...config, data }),
    put: (url: string, data?: any, config?: any) => makeRequest('PUT', url, { ...config, data }),
    delete: (url: string, config?: any) => makeRequest('DELETE', url, config),
    patch: (url: string, data?: any, config?: any) => makeRequest('PATCH', url, { ...config, data }),
    defaults: {
      headers: {
        common: {},
      },
    },
  };

  return { default: mockAxios };
});

// Establish API mocking before all tests
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

// Reset any request handlers that we may add during the tests,
// so they don't affect other tests
afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetHandlers(); // Reset in-memory data stores to initial state
});

// Clean up after the tests are finished
afterAll(() => server.close());

// Mock window.alert
globalThis.alert = vi.fn();

// Mock window.confirm
globalThis.confirm = vi.fn(() => true);

// Mock window.location for react-router
delete (window as any).location;
(window as any).location = {
  reload: vi.fn(),
  origin: 'http://localhost:3000',
  href: 'http://localhost:3000',
  pathname: '/',
  search: '',
  hash: '',
};


