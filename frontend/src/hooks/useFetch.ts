import { useCallback, useEffect, useState } from "react";
import axios, { AxiosResponse } from "axios";
import { toast } from "sonner";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
export const useFetch = <T extends { message?: string }, P extends unknown[]>(
  apiFunction: (...args: P) => Promise<AxiosResponse<ApiResponse<T>>>,
) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (...args: P): Promise<T | null> => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiFunction(...args);
        if (response.data.success === true) {
          setData(response.data.data);
          toast.success(response.data.message ?? "Operation successful!");
          return response.data.data;
        }
        toast.error(response.data.message);
        return null;
      } catch (err) {
        const message = axios.isAxiosError(err)
          ? err.response?.data?.message || err.message
          : err instanceof Error
            ? err.message
            : "Something went wrong";
        toast.error(message);
        setError(message);

        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiFunction],
  );
  const reset = () => {
    setData(null);
    setError(null);
  };
  return { data, loading, error, execute, reset };
};
