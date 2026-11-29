import { ProductsService } from "./classes/products.service.ts";
import { RatingsService } from "./classes/ratings-service.ts";
import { AuthService } from "./classes/auth-service.ts";
import type { Product } from "./interfaces/product.ts";
import { MapService } from "./classes/map-service.ts";
import type { User } from "./interfaces/user.ts";
import type { TransactionRating } from "./interfaces/product.ts";
import { UserService } from "./classes/user-service.ts";
import { Logout } from "./utils.ts";

const productsService = new ProductsService();
const ratingsService = new RatingsService();
const authService = new AuthService();
const userService = new UserService();
const productId = Number(new URLSearchParams(location.search).get("id"));

const mainPhoto = document.getElementById("mainPhoto") as HTMLImageElement;
const category = document.getElementById("category") as HTMLSpanElement;
const status = document.getElementById("status") as HTMLSpanElement;
const bookmarkBtn = document.getElementById("bookmarkBtn") as HTMLButtonElement;
const title = document.getElementById("title") as HTMLHeadingElement;
const price = document.getElementById("price") as HTMLHeadingElement;
const description = document.getElementById(
  "description"
) as HTMLParagraphElement;
const buyBtn = document.getElementById("buyProduct") as HTMLButtonElement;
const deleteBtn = document.getElementById("deleteProduct") as HTMLButtonElement;
const datePublished = document.getElementById(
  "datePublished"
) as HTMLSpanElement;
const numVisits = document.getElementById("numVisits") as HTMLSpanElement;
const distance = document.getElementById("distance") as HTMLSpanElement;

const ownerPhoto = document.getElementById("ownerPhoto") as HTMLImageElement;
const ownerName = document.getElementById("ownerName") as HTMLDivElement;
const ownerEmail = document.getElementById("ownerEmail") as HTMLElement;

const transactionCard = document.getElementById(
  "transactionCard"
) as HTMLDivElement;
const dateTransaction = document.getElementById(
  "dateTransaction"
) as HTMLSpanElement;
const ratingsRow = document.getElementById("ratingsRow") as HTMLDivElement;
const pendingRatingCard = document.getElementById(
  "pendingRatingCard"
) as HTMLDivElement;
const btnRateTransaction = document.getElementById(
  "btnRateTransaction"
) as HTMLButtonElement;

const ratingFormContainer = document.getElementById(
  "ratingFormContainer"
) as HTMLDivElement;
const ratingForm = document.getElementById("ratingForm") as HTMLFormElement;
const ratingComment = document.getElementById(
  "ratingComment"
) as HTMLTextAreaElement;
const btnCancelRating = document.getElementById(
  "btnCancelRating"
) as HTMLButtonElement;

const ratingTemplate = document.getElementById(
  "ratingTemplate"
) as HTMLTemplateElement;

const logoutLink = document.getElementById("logout") as HTMLAnchorElement;
const priceFormatter = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});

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
let currentOwnerId: number | null = null;
let mapService: MapService | null = null;
let myId: number | null = null;

//Fetch the product data from the server and populate the corresponding HTMLelements
function showProduct(product: Product): void {
  mainPhoto.src = product.mainPhoto;
  mainPhoto.alt = product.title;
  category.textContent = product.category.name;
  status.textContent =
    product.status === 1
      ? "On sale"
      : product.status === 3
        ? "Sold"
        : "Reserved";
  title.textContent = product.title;
  price.textContent = priceFormatter.format(product.price);
  description.textContent = product.description;
  datePublished.textContent = dateFormatter.format(
    new Date(product.datePublished)
  );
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

  currentOwnerId = product.owner.id;
}

async function getProduct(): Promise<void> {
  const product = await productsService.get(productId);
  currentProduct = product;
  showProduct(product);
  showSellerMap(product.owner);
  showTransaction(product);
  showPendingRating(product);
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
  if (!confirm(`Are you sure you want to delete "${currentProduct.title}"?`))
    return;

  productsService
    .delete(currentProduct.id)
    .then(() => location.assign("index.html"))
    .catch(error => {
      console.error(error);
      alert("Could not delete the product.");
    });
}

//The seller avatar and name
function openSellerProfile(): void {
  if (currentOwnerId === null) return;
  location.assign(`profile.html?id=${currentOwnerId}`); // corresponding user id
}

//Seller’s location
function showSellerMap(owner: User): void {
  if (mapService !== null) return;

  const coords = { latitude: owner.lat, longitude: owner.lng };
  mapService = new MapService(coords, "map");
  mapService.createMarker(coords);
}

//Create the card with the ratings
function createRatingCard(
  role: string,
  user: User,
  score: number,
  comment: string
): HTMLElement {
  const fragment = ratingTemplate.content.cloneNode(true) as DocumentFragment;
  const card = fragment.firstElementChild as HTMLElement;

  card
    .querySelector<HTMLImageElement>(".rating-photo")
    ?.setAttribute("src", user.photo);
  card.querySelector(".rating-name")?.append(`${role}: ${user.name}`);
  card.querySelector(".rating-email")?.append(user.email);
  card
    .querySelector(".rating-stars")
    ?.append("★".repeat(score) + "☆".repeat(5 - score));
  card.querySelector(".rating-score")?.append(`${score}/5`);
  card.querySelector(".rating-comment")?.append(comment);

  return card;
}

function showTransaction(product: Product): void {
  const sold = product.status === 3;
  transactionCard.classList.toggle("d-none", !sold);
  if (!sold || !product.rating) return;

  if (product.rating.dateTransaction) {
    dateTransaction.textContent = dateFormatter.format(
      new Date(product.rating.dateTransaction)
    );
  }

  ratingsRow.querySelectorAll(".rating-card").forEach(card => card.remove());
  const cards: HTMLElement[] = [];
  const buyerRating = product.rating.buyerRating;
  const buyerComment = product.rating.buyerComment;
  const sellerRating = product.rating.sellerRating;
  const sellerComment = product.rating.sellerComment;

  //User who bought this product
  if (product.soldTo && buyerRating != null) {
    cards.push(
      createRatingCard("Buyer", product.soldTo, buyerRating, buyerComment ?? "")
    );
  }
  //Seller
  if (sellerRating != null) {
    cards.push(
      createRatingCard(
        "Seller",
        product.owner,
        sellerRating,
        sellerComment ?? ""
      )
    );
  }

  ratingsRow.prepend(...cards);
}
//Show the pending rating message
function showPendingRating(product: Product): void {
  const rating: TransactionRating = product.rating ?? {};
  const isSeller = product.mine;
  const isBuyer = product.soldTo?.id === myId;
  const needsReview =
    product.status === 3 &&
    ((isSeller && rating.sellerRating == null) ||
      (isBuyer && rating.buyerRating == null));

  pendingRatingCard.classList.toggle("d-none", !needsReview);
  ratingFormContainer.classList.add("d-none");
}

bookmarkBtn.addEventListener("click", toggleBookmark);
buyBtn.addEventListener("click", buyProduct);
deleteBtn.addEventListener("click", deleteProduct);
ownerPhoto.addEventListener("click", openSellerProfile);
ownerName.addEventListener("click", openSellerProfile);

btnRateTransaction.addEventListener("click", () => {
  pendingRatingCard.classList.add("d-none");
  ratingFormContainer.classList.remove("d-none");
});

btnCancelRating.addEventListener("click", () => {
  ratingFormContainer.classList.add("d-none");
  if (currentProduct) showPendingRating(currentProduct);
});

ratingForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!currentProduct || !ratingForm.reportValidity()) return;

  const formData = new FormData(ratingForm);
  const score = Number(formData.get("ratingScore"));
  const comment = ratingComment.value.trim();

  ratingsService
    .post({ rating: score, comment, product: currentProduct.id })
    .then(() => {
      ratingForm.reset();
      return getProduct();
    })
    .catch((error: unknown) => {
      console.error(error);
      alert("Could not send the review.");
    });
});

async function loadCurrentUser(): Promise<void> {
  const me = await userService.getProfile();
  myId = me.id;
}

//Log Out
Logout(logoutLink);

if (!productId) {
  location.assign("index.html"); //redirect to index.html
} else {
  authService
    .checkToken()
    .then(() =>
      loadCurrentUser()
        .then(() => getProduct())
        .catch(console.error)
    )
    .catch(() => location.assign("login.html"));
}
