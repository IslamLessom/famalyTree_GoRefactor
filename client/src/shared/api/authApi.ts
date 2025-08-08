import { apiClient } from "./apiClient";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Функция для входа в систему
export const login = async (
  credentials: LoginRequest
): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post<AuthResponse>(
      "/auth/login",
      credentials
    );

    // Сохраняем токен
    if (response.token) {
      apiClient.setToken(response.token);
    }

    return response;
  } catch (error) {
    console.error("Ошибка при входе:", error);
    throw error;
  }
};

// Функция для регистрации
export const register = async (
  userData: RegisterRequest
): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post<AuthResponse>(
      "/auth/register",
      userData
    );

    // Сохраняем токен
    if (response.token) {
      apiClient.setToken(response.token);
    }

    return response;
  } catch (error) {
    console.error("Ошибка при регистрации:", error);
    throw error;
  }
};

// Функция для выхода из системы
export const logout = async (): Promise<void> => {
  try {
    await apiClient.post("/auth/logout", {});
  } catch (error) {
    console.error("Ошибка при выходе:", error);
  } finally {
    // Удаляем токен в любом случае
    apiClient.removeToken();
  }
};

// Функция для получения профиля пользователя
export const getProfile = async (): Promise<User> => {
  try {
    const response = await apiClient.get<User>("/auth/profile");
    return response;
  } catch (error) {
    console.error("Ошибка при получении профиля:", error);
    throw error;
  }
};

// Функция для получения пользователя по ID
export const getUser = async (userId: string): Promise<User> => {
  try {
    const response = await apiClient.get<User>(`/auth/user/${userId}`);
    return response;
  } catch (error) {
    console.error("Ошибка при получении пользователя:", error);
    throw error;
  }
};
