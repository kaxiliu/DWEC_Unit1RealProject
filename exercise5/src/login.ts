import { AuthService } from "./classes/auth-service.ts";
import { MyGeolocation } from "./classes/my-geolocation.ts";
import type { LoginData } from "./interfaces/user.ts";

const authService = new AuthService();
const form = document.getElementById("form-login") as HTMLFormElement;
const errorInfo = document.getElementById("errorInfo") as HTMLParagraphElement;

async function sendForm(event: Event): Promise<void> {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const formData = new FormData(form);
  const loginData: LoginData = {
    email: formData.get("email")?.toString() ?? "",
    password: formData.get("password")?.toString() ?? "",
  };

  try {
    const { latitude, longitude } = await MyGeolocation.getLocation();
    loginData.lat = latitude;
    loginData.lng = longitude;
  } catch {
    // Sin ubicación ,login sin coordenadas
  }


  try {
    await authService.login(loginData);
    location.assign("index.html"); //Redirigir a index.html
  } catch (error) {
    const serverError = error as { error?: string };
    errorInfo.textContent = serverError.error ?? "Login failed.";
    alert(errorInfo.textContent);
  }
}

form.addEventListener("submit", sendForm);

// Si ya hay sesión válida, redirigir a index.html
authService
  .checkToken()
  .then(() => location.assign("index.html"))
  .catch(console.error);
