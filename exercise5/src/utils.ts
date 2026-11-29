import { AuthService } from "./classes/auth-service.ts";

export function Logout(logoutLink: HTMLAnchorElement): void {
  logoutLink.addEventListener("click", event => {
    event.preventDefault();
    new AuthService().logout();
    location.assign("login.html");
  });
}
