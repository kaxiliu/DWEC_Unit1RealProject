import { ProductsService } from "./classes/products.service.ts";
import type { Product } from "./interfaces/product.ts";

const productsService = new ProductsService();
const productId = Number(new URLSearchParams(location.search).get("id"));


const mainPhoto = document.getElementById("mainPhoto") as HTMLImageElement;
const category = document.getElementById("category") as HTMLSpanElement;
const status = document.getElementById("status") as HTMLSpanElement;
const bookmarkBtn = document.getElementById("bookmarkBtn") as HTMLButtonElement;
const title = document.getElementById("title") as HTMLHeadingElement;
const price = document.getElementById("price") as HTMLHeadingElement;
const description = document.getElementById("description") as HTMLParagraphElement;
const buyBtn = document.getElementById("buyProduct") as HTMLButtonElement;
const deleteBtn = document.getElementById("deleteProduct") as HTMLButtonElement;
const datePublished = document.getElementById("datePublished") as HTMLSpanElement;
const numVisits = document.getElementById("numVisits") as HTMLSpanElement;
const distance = document.getElementById("distance") as HTMLSpanElement;

const ownerPhoto = document.getElementById("ownerPhoto") as HTMLImageElement;
const ownerName = document.getElementById("ownerName") as HTMLDivElement;
const ownerEmail = document.getElementById("ownerEmail") as HTMLElement;

const transactionCard = document.getElementById("transactionCard") as HTMLDivElement;
const dateTransaction = document.getElementById("dateTransaction") as HTMLSpanElement;
const ratingsRow = document.getElementById("ratingsRow") as HTMLDivElement;
const pendingRatingCard = document.getElementById("pendingRatingCard") as HTMLDivElement;
const pendingRatingMessage = document.getElementById("pendingRatingMessage") as HTMLElement;
const btnRateTransaction = document.getElementById("btnRateTransaction") as HTMLButtonElement;

const ratingFormContainer = document.getElementById("ratingFormContainer") as HTMLDivElement;
const ratingForm = document.getElementById("ratingForm") as HTMLFormElement;
const ratingComment = document.getElementById("ratingComment") as HTMLTextAreaElement;
const btnSubmitRating = document.getElementById("btnSubmitRating") as HTMLButtonElement;
const btnCancelRating = document.getElementById("btnCancelRating") as HTMLButtonElement;

const address = document.getElementById("address") as HTMLDivElement;
const map = document.getElementById("map") as HTMLDivElement;
const ratingTemplate = document.getElementById("ratingTemplate") as HTMLTemplateElement;

const logoutLink = document.getElementById("logout") as HTMLAnchorElement;
const priceFormatter = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR",});

//  The date must be formatted in spanish
const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

// Distance must be formatted as a number with 2 decimals
const distanceFormatter = new Intl.NumberFormat("es-ES", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});


let currentProduct: Product | null = null;


//Fetch the product data from the server and populate the corresponding HTMLelements
function showProduct(product: Product): void {
  mainPhoto.src = product.mainPhoto;
  mainPhoto.alt = product.title;
  category.textContent = product.category.name;
  status.textContent = product.status === 1 ? "On sale" : product.status === 3 ? "Sold" : "Reserved";
  title.textContent = product.title;
  price.textContent = priceFormatter.format(product.price);
  description.textContent = product.description;
  datePublished.textContent = dateFormatter.format(new Date(product.datePublished));
  numVisits.textContent = String(product.numVisits);
  distance.textContent = distanceFormatter.format(product.distance);

  ownerPhoto.src = product.owner.photo;
  ownerPhoto.alt = product.owner.name;
  ownerName.textContent = product.owner.name;
  ownerEmail.textContent = product.owner.email;
  
  //The “Save” button
  bookmarkBtn.classList.toggle("active", product.bookmarked);
  // The “Buy” button
  buyBtn.classList.toggle("d-none", product.status !== 1 || product.mine);
  //The "Delete" button
  deleteBtn.classList.toggle("d-none", !product.mine);
}


async function getProduct(): Promise<void> {
  const product = await productsService.get(productId);
  currentProduct = product;
  showProduct(product);
}


//Click to change bookmark status
function toggleBookmark(): void {
  if (!currentProduct) return;

  //add or remove from favorites
  const saveRequest = currentProduct.bookmarked
    ? productsService.unbookmark(currentProduct.id)
    : productsService.bookmark(currentProduct.id);

  saveRequest
    .then(() => getProduct())
    .catch(error => {
      console.error(error);
      alert("Could not update favorites.");
    });
}

//Click to buy product
function buyProduct(): void {
  if (!currentProduct) return;
  if (!confirm("Do you want to buy this product?")) return;

  productsService
    .buy(currentProduct.id)
    .then(() => getProduct())
    .catch(error => {
      console.error(error);
      alert("Could not buy the product.");
    });
}

function deleteProduct(): void {
  if (!currentProduct) return;
  if (!confirm(`Are you sure you want to delete "${currentProduct.title}"?`)) return;

  productsService
    .delete(currentProduct.id)
    .then(() => location.assign("index.html"))
    .catch(error => {
      console.error(error);
      alert("Could not delete the product.");
    });
}




bookmarkBtn.addEventListener("click", toggleBookmark);
buyBtn.addEventListener("click", buyProduct);
deleteBtn.addEventListener("click", deleteProduct);

if (!productId) {
  location.assign("index.html"); //redirect to index.html
} else {
  getProduct().catch(console.error);
}