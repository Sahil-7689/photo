import { useState, useCallback } from 'react';
import axios, { AxiosRequestConfig } from 'axios';

export function useApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(async <T>(config: AxiosRequestConfig): Promise<T | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios(config);
      return response.data as T;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'An error occurred';
      setError(errMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, request };
}
