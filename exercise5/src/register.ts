import { AuthService } from "./classes/auth-service.ts";
import { MyGeolocation } from "./classes/my-geolocation.ts";
import type { Coordinates } from "./interfaces/coordinates.ts";
import type { RegisterData } from "./interfaces/user.ts";

const form = document.getElementById("form-register") as HTMLFormElement;
const authService = new AuthService();

const emailInput = document.getElementById("email") as HTMLInputElement;
const email2Input = document.getElementById("email2") as HTMLInputElement;
const photoInput = document.getElementById("photo") as HTMLInputElement;
const imgPreview = document.getElementById("imgPreview") as HTMLImageElement;
const latInput = document.getElementById("lat") as HTMLInputElement;
const lngInput = document.getElementById("lng") as HTMLInputElement;

let coords: Coordinates | null = null;
let photoBase64 = "";

// Comprueba que los dos emails coincidan
function checkEmailsMatch(): void {
  email2Input.setCustomValidity(
    emailInput.value === email2Input.value ? "" : "Emails must match."
  );
}

// Muestra la vista previa de la imagen
function loadImage(event: Event): void {
  const file = (event.target as HTMLInputElement).files?.[0];
  photoBase64 = "";
  imgPreview.src = "";
  imgPreview.classList.add("d-none");

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    photoInput.setCustomValidity("File must be an image.");
  } else if (file.size > 200000) {
    photoInput.setCustomValidity("You can't add an image larger than 200KB.");
  } else {
    photoInput.setCustomValidity("");

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      photoBase64 = reader.result as string;
      imgPreview.src = photoBase64;
      imgPreview.classList.remove("d-none");
    });

    reader.readAsDataURL(file);
  }

  photoInput.reportValidity();
}

// Obtiene la posición del usuario
async function loadLocation(): Promise<void> {
  try {
    coords = await MyGeolocation.getLocation();

    latInput.value = coords.latitude.toString();
    lngInput.value = coords.longitude.toString();
  } catch (error) {
    console.error(error);
  }
}

async function sendFormRegister(event: Event): Promise<void> {
  event.preventDefault();

  checkEmailsMatch();

  if (!form.reportValidity()) return;

  if (!coords) {
    alert("Your location is needed to create an account.");
    return;
  }

  if (!photoBase64) {
    alert("You must select an avatar image.");
    return;
  }

  const formData = new FormData(form);

  const userData: RegisterData = {
    name: formData.get("nameUser")?.toString().trim() ?? "",
    email: formData.get("email")?.toString() ?? "",
    password: formData.get("password")?.toString() ?? "",
    photo: photoBase64,
    lat: coords.latitude,
    lng: coords.longitude,
  };

  try {
    await authService.register(userData);
    location.assign("login.html");
  } catch (error) {
    const { message } = error as { message?: string | string[] };
    alert(message?.toString() ?? "Registration failed. Please try again.");
  }
}

form.addEventListener("submit", sendFormRegister);

emailInput.addEventListener("input", checkEmailsMatch);
email2Input.addEventListener("input", checkEmailsMatch);
photoInput.addEventListener("change", loadImage);

// Obtener ubicación al cargar la página
loadLocation().catch(console.error);

// Si ya hay sesión válida, redirigir a index.html
authService
  .checkToken()
  .then(() => location.assign("index.html"))
  .catch(console.error);
