import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { useAuthStore } from '@/shared/store/authStore';
import { handleSessionExpired } from '@/shared/lib/sessionExpired';



const apiClient = axios.create({

  baseURL: '/api/v1',

  headers: { 'Content-Type': 'application/json' },

});



let refreshPromise: Promise<string | null> | null = null;



export async function tryRefreshSession(): Promise<boolean> {

  const token = await refreshAccessToken();

  return token != null;

}



async function refreshAccessToken(): Promise<string | null> {
  const { refreshToken } = useAuthStore.getState();

  if (!refreshToken) {
    handleSessionExpired();
    return null;
  }

  try {
    const { data } = await axios.post<{ success: boolean; data: { accessToken: string; refreshToken?: string } }>(
      '/api/v1/auth/refresh',
      { refreshToken },
    );
    const newAccess = data.data.accessToken;
    const newRefresh = data.data.refreshToken ?? refreshToken;
    useAuthStore.getState().setTokens(newAccess, newRefresh);
    return newAccess;
  } catch {
    handleSessionExpired();
    return null;
  }
}



function shouldAttemptRefresh(url?: string) {
  if (!url) return true;
  return !url.includes('/auth/refresh') && !url.includes('/auth/login');
}



apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {

  const token = useAuthStore.getState().accessToken;

  if (token) {

    config.headers.Authorization = `Bearer ${token}`;

  }

  return config;

});



apiClient.interceptors.response.use(

  (response) => response,

  async (error: AxiosError) => {

    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (

      error.response?.status === 401 &&

      original &&

      !original._retry &&

      shouldAttemptRefresh(original.url)

    ) {

      original._retry = true;

      if (!refreshPromise) {

        refreshPromise = refreshAccessToken().finally(() => {

          refreshPromise = null;

        });

      }

      const newToken = await refreshPromise;

      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(original);
      }
    }

    return Promise.reject(error);

  },

);



export default apiClient;


