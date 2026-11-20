export interface UserLogin {
  email: string;
  password: string;
  lat: number;
  lng: number;
}

export interface LoginResponse {
  accessToken: string;
}

export interface ErrorResponse {
  status: number;
  error: string;
}