import { AuthService } from "./classes/auth-service.ts";
import { CategoriesService } from "./classes/categories.service.ts";
import { ProductsService } from "./classes/products.service.ts";
import type { ProductPost } from "./interfaces/product.ts";

const authService = new AuthService();
const categoriesService = new CategoriesService();
const productsService = new ProductsService();

const form = document.getElementById("newProduct") as HTMLFormElement;
const imageInput = document.getElementById("image") as HTMLInputElement;
const imgPreview = document.getElementById("imgPreview") as HTMLImageElement;
const categorySelect = document.getElementById("category") as HTMLSelectElement;
const logoutLink = document.getElementById("logout") as HTMLAnchorElement;

let photoBase64 = "";


function loadImage(event: Event): void {
  const file = (event.target as HTMLInputElement).files?.[0];
  photoBase64 = "";
  imgPreview.src = "";
  imgPreview.classList.add("d-none");
  imageInput.setCustomValidity("");

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    imageInput.setCustomValidity(
        "File must be an image."
    );
  } else if (file.size > 200_000) {
    imageInput.setCustomValidity(
        "You can't add an image larger than 200KB."
    );
  } else {
    imageInput.setCustomValidity("");

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      photoBase64 = reader.result as string;
      imgPreview.src = photoBase64;
      imgPreview.classList.remove("d-none");
    });
    reader.readAsDataURL(file);
  }

  imageInput.reportValidity();
}


async function sendForm(event: Event): Promise<void> {
  event.preventDefault();
  if (!form.reportValidity()) return;

  if (!photoBase64) {
    alert("Please wait for the image to load or select a valid image.");
    return;
  }

  const formData = new FormData(form);

  const product: ProductPost = {
    title: formData.get("title")?.toString().trim() ?? "",
    description: formData.get("description")?.toString().trim() ?? "",
    mainPhoto: photoBase64,
    price: Number(formData.get("price")),
    category: Number(categorySelect.value),
  };

  try {
    await productsService.post(product);
    location.assign("index.html");
  } catch (error) {
    alert(error instanceof Error ? error.message : "Could not send the form.");
  }
}


imageInput.addEventListener("change", loadImage);


form.addEventListener("submit", event => {
  sendForm(event).catch(console.error);
});



//Log Out
logoutLink.addEventListener("click", event => {
  event.preventDefault();
  authService.logout();
  location.assign("login.html");  //Redirigir a login.html
});


authService
  .checkToken()
  .then(() => categoriesService.getAll())
  .then(categories => {
    categories.forEach(c => categorySelect.append(new Option(c.name, String(c.id))));
  })
  .catch(error => {
    if (error instanceof Error) {
      alert(error.message);
    } else {
      location.assign("login.html");
    }
  });