import axios from 'axios';

import { submitForm } from '../api/formService';
import { request } from '@/api/requestService';
import axiosInstance from '@/api/axiosInstance';
import { useAuthStore } from '@/store/useAuthStore';
import { useUserStore } from '@/store/useUserStore';
import { ApiEndpoint, HttpMethod } from '@/enums';
import { getCsrfHeader, setCsrfToken } from '@/utils/csrf';
import { RegisterRequest, RegisterResponse, VerifyResponse, VerifyRequest, LoginResponse, LoginRequest, IUserItem } from '@/types/';

const refreshAccessToken = async (): Promise<boolean> => {
  try {
    const response = await axios({
      method: 'post',
      url: `${import.meta.env.VITE_API_URL}${ApiEndpoint.REFRESH}`,
      data: {},
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
        ...getCsrfHeader(),
      },
    });

    setCsrfToken(response.data?.csrfToken);

    return true;
  } catch (error) {
    console.error("Рефреш сесії не вдався:", error);
    return false;
  }
};

const logoutUser = async (): Promise<void> => {
  try {
    await axiosInstance.post(ApiEndpoint.LOGOUT);
  } catch (error) {
    console.error("Не вдалося виконати вихід на сервері:", error);
  } finally {
    setCsrfToken(null);
    useAuthStore.getState().clearSession();
    useUserStore.getState().clearUser();
  }
};

const registerUser = async (userData: Partial<RegisterRequest>): Promise<RegisterResponse> => {
  const data = await request<RegisterResponse>({
    url: ApiEndpoint.SIGNUP,
    method: HttpMethod.POST,
    data: userData,
  });

  return data;
};

const useRegister = () => {
  const register = async (data: RegisterRequest) => {
    return await submitForm<RegisterRequest, RegisterResponse>({
      url: ApiEndpoint.SIGNUP,
      method: HttpMethod.POST,
      data,
    });
  };

  return { register };
};

const verifyPhoneNumber = async (code: VerifyRequest, sessionToken : string | null): Promise<VerifyResponse> => {

  if (sessionToken === null) {
   throw new Error("Помилка сесії: відсутній токен верифікації.");
  }

  const data = await request<VerifyResponse>({
    headers: { Authorization: `Bearer ${sessionToken}` },
    url: ApiEndpoint.USER_VERIFY,
    method: HttpMethod.POST,
    data: code,
  });

  setCsrfToken(data.csrfToken);

  return data;
};

const verifyPhoneLogin = async (code: VerifyRequest, sessionToken : string | null): Promise<VerifyResponse> => {

  if (sessionToken === null) {
    throw new Error("Помилка сесії: відсутній токен верифікації.");
  }

  const data = await request<VerifyResponse>({
    headers: { Authorization: `Bearer ${sessionToken}` },
    url: ApiEndpoint.USER_VERIFY_LOGIN,
    method: HttpMethod.POST,
    data: code,
  });

  setCsrfToken(data.csrfToken);

  return data;
};

const login = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await request<LoginResponse>({
    url: ApiEndpoint.SIGNIN,
    method: HttpMethod.POST,
    data,
  });

  return response;
};

const handleAuthError = () => {
  const { clearSession } = useAuthStore.getState();
  clearSession();
  useUserStore.getState().clearUser();
};

const getUserProfile = async (): Promise<IUserItem> => {
  const data = await request<IUserItem>({
    url: ApiEndpoint.USER,
    method: HttpMethod.GET,
  });

  setCsrfToken(data.csrfToken);

  return data;
};

export {
  handleAuthError,
  login,
  verifyPhoneLogin,
  verifyPhoneNumber,
  useRegister,
  refreshAccessToken,
  registerUser,
  getUserProfile,
  logoutUser
}


