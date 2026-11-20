import type { LoginResponse, UserLogin } from "../interfaces/auth.ts";
import { Http } from "./http.ts";

const SERVER = "http://localhost:3000";

export class AuthService {
  #http = new Http();

  async login(userLogin: UserLogin): Promise<void> {
    const resp = await this.#http.post<LoginResponse, UserLogin>(
      `${SERVER}/auth/login`,
      userLogin
    );
    localStorage.setItem("token", resp.accessToken);
  }
}