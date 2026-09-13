export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  avatar: string;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  avatar: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}
