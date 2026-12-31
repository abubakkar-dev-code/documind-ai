import { useCallback, useState } from "react";
import axios, { AxiosResponse } from "axios";
import { toast } from "sonner";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
type UseFetchOptions = {
  successToast?: boolean;
};

export const useFetch = <T, P extends unknown[]>(
  apiFunction: (...args: P) => Promise<AxiosResponse<ApiResponse<T>>>,
  options: UseFetchOptions = {},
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
          if (options.successToast !== false) {
            toast.success(response.data.message ?? "Operation successful!");
          }
          return response.data.data;
        }
        const message = response.data.message || "Something went wrong";
        setError(message);
        toast.error(message);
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
    [apiFunction, options.successToast],
  );
  const reset = () => {
    setData(null);
    setError(null);
  };
  return { data, loading, error, execute, reset };
};
