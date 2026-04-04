import { useState, useCallback, useEffect } from "react";
import { apiService } from "../services/api";
import type { ApiError } from "../services/api";

/**
 * useApi Hook - Simplifies API calls with loading, error, and data states
 *
 * Usage:
 * const { data, isLoading, error, refetch } = useApi(
 *   () => apiService.get('/students'),
 *   []
 * )
 */
export function useApi<T>(fetchFn: () => Promise<T>, dependencies: any[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  const execute = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err as ApiError);
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [fetchFn]);

  useEffect(() => {
    execute();
  }, dependencies);

  const refetch = useCallback(async () => {
    await execute();
  }, [execute]);

  return {
    data,
    isLoading,
    error,
    refetch,
    isError: !!error,
  };
}

/**
 * useMutation Hook - For POST, PUT, PATCH, DELETE operations
 *
 * Usage:
 * const { mutate, isLoading, error } = useMutation(
 *   (data) => apiService.post('/students', data)
 * )
 */
export function useMutation<TData, TResponse>(
  mutationFn: (data: TData) => Promise<TResponse>,
) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [data, setData] = useState<TResponse | null>(null);

  const mutate = useCallback(
    async (payload: TData) => {
      try {
        setIsLoading(true);
        setError(null);
        const result = await mutationFn(payload);
        setData(result);
        return result;
      } catch (err) {
        const apiError = err as ApiError;
        setError(apiError);
        throw apiError;
      } finally {
        setIsLoading(false);
      }
    },
    [mutationFn],
  );

  return {
    mutate,
    isLoading,
    error,
    data,
    isError: !!error,
  };
}

/**
 * useApiMutation Hook - Combines API service with mutation hook
 *
 * Usage:
 * const { execute, isLoading, error } = useApiMutation(
 *   'post',
 *   '/students'
 * )
 *
 * // Then in event handler:
 * await execute(studentData)
 */
export function useApiMutation(
  method: "post" | "put" | "patch" | "delete",
  endpoint: string,
) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [data, setData] = useState<any | null>(null);

  const execute = useCallback(
    async (payload?: any) => {
      try {
        setIsLoading(true);
        setError(null);

        let result: any;
        switch (method) {
          case "post":
            result = await apiService.post(endpoint, payload);
            break;
          case "put":
            result = await apiService.put(endpoint, payload);
            break;
          case "patch":
            result = await apiService.patch(endpoint, payload);
            break;
          case "delete":
            result = await apiService.delete(endpoint);
            break;
        }

        setData(result);
        return result;
      } catch (err) {
        const apiError = err as ApiError;
        setError(apiError);
        throw apiError;
      } finally {
        setIsLoading(false);
      }
    },
    [method, endpoint],
  );

  return {
    execute,
    isLoading,
    error,
    data,
    isError: !!error,
  };
}
