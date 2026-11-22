import { AuthService } from "./classes/auth-service.ts";
import { ProductsService } from "./classes/products.service.ts";
import type { Product } from "./interfaces/product.ts";

const authService = new AuthService();
const productsService = new ProductsService(); 

const container = document.getElementById("productsContainer") as HTMLDivElement;
const cardTemplate = document.getElementById("productTemplate") as HTMLTemplateElement;
const logoutLink = document.getElementById("logout") as HTMLAnchorElement;

const loadMoreBtn = document.getElementById("loadMore") as HTMLButtonElement;
const searchForm = document.getElementById("searchForm") as HTMLFormElement;
const searchInput = document.getElementById("search") as HTMLInputElement;
const orderSelect = document.getElementById("order") as HTMLSelectElement;
const filterInfo = document.getElementById("filterInfo") as HTMLDivElement;


const urlParams = new URLSearchParams(location.search);

/* Filtering: Update global state variables */
const state = {
  page: 1,
  totalPages: 1,
  total: 0,
  sort: orderSelect.value,
  search: "",
  user: urlParams.has("user") ? Number(urlParams.get("user")) : undefined,
  status: urlParams.get("status") ?? undefined,
};

//  The date must be formatted in spanish
const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

// Distance must be formatted as a number with 2 decimals 
const distanceFormatter = new Intl.NumberFormat("es-ES", {minimumFractionDigits: 2, maximumFractionDigits: 2,});


/** Data display by card */
function createCard(product: Product): HTMLElement {
  const fragment = cardTemplate.content.cloneNode(true) as DocumentFragment;
  const card = fragment.firstElementChild as HTMLElement;

  //The image and the title are inside links
  const detailUrl = `product-detail.html?id=${product.id}`;
  //The seller avatar and name 
  const profileUrl = `profile.html?id=${product.owner.id}`;

  const productLink = card.querySelector<HTMLAnchorElement>(".product-img-link");
  productLink?.setAttribute("href", detailUrl);

  const img = card.querySelector<HTMLImageElement>(".card-img-top");
  img?.setAttribute("src", product.mainPhoto);
  img?.setAttribute("alt", product.title);

  const titleLink = card.querySelector<HTMLAnchorElement>(".card-title");
  titleLink?.setAttribute("href", detailUrl);
  titleLink?.append(product.title);

  card.querySelector(".badge")?.append(product.category.name);
  const priceFormatter = new Intl.NumberFormat("es-ES", {style: "currency",currency: "EUR",});
  card.querySelector(".fs-5")?.append(priceFormatter.format(product.price));
  card.querySelector(".card-text")?.append(product.description);

  card.querySelector(".avatar-link")?.setAttribute("href", profileUrl);
  card.querySelector(".avatar img")?.setAttribute("src", product.owner.photo);
  card.querySelector(".avatar img")?.setAttribute("alt", product.owner.name);

  const sellerName = card.querySelector<HTMLAnchorElement>(".name");
  sellerName?.setAttribute("href", profileUrl);
  sellerName?.append(product.owner.name);

  card.querySelector(".card-footer small.text-muted")?.append(
    dateFormatter.format(new Date(product.datePublished))
  );
  card.querySelector(".views")?.append(String(product.numVisits));
  card.querySelector(".distance")?.append(
    `${distanceFormatter.format(product.distance)} km`
  );

  const deleteBtn = card.querySelector<HTMLButtonElement>(".delete");
  if (deleteBtn) {
    deleteBtn.classList.toggle("d-none", !product.mine);
    deleteBtn.addEventListener("click", () => {
      deleteProduct(product, card).catch(console.error);
    });
  }

  return card;
}



//Delete the product
async function deleteProduct(product: Product, card: HTMLElement): Promise<void> {
  if (!confirm(`¿Seguro que quieres eliminar "${product.title}"?`)) return;

  try {
    await productsService.delete(product.id);
    card.remove();
    state.total -= 1;
    updateFilterInfo(state.total);
  } catch {
    alert("No se pudo eliminar el producto.");
  }
}

/*Display a feedback message to the user below the search bar
indicating the active filters */
function updateFilterInfo(totalProducts: number): void {
  const parts = [`Showing ${totalProducts} products`];
  if (state.search) parts.push(`matching "${state.search}"`);
  if (state.user !== undefined) parts.push(`from user ${state.user}`);
  if (state.status) parts.push(`with status "${state.status}"`);
  parts.push(`Sorted by ${state.sort}.`);
  filterInfo.textContent = parts.join(" ");
}

//Fetch Page (getPage)
async function fetchPage(page: number): Promise<void> {
  const resp = await productsService.getPage({
    page,
    sort: state.sort,
    search: state.search,
    user: state.user,
    status: state.status,
  });

  state.page = resp.page;
  state.totalPages = resp.total_pages;
  state.total = resp.total_products;

  resp.products.forEach(p => container.append(createCard(p)));

  loadMoreBtn.classList.toggle("d-none", state.page >= state.totalPages);
  updateFilterInfo(state.total);
}

//Reset
async function resetAndLoad(): Promise<void> {
  container.replaceChildren();
  await fetchPage(1);
}


//Submit the form  And Reload
searchForm.addEventListener("submit", event => {
  event.preventDefault();
  state.search = searchInput.value.trim();
  state.sort = orderSelect.value;
  resetAndLoad()
          .catch(() => alert("Could not load products. Please try again."));
});

//Implement the "Load more products" button to fetch the next page
loadMoreBtn.addEventListener("click", () => {
  fetchPage(state.page + 1)
          .catch(() => alert("Could not load more products."));
});

//Log Out
logoutLink.addEventListener("click", event => {
  event.preventDefault();
  authService.logout();
  location.assign("login.html");  //Redirigir a login.html
});


authService
  .checkToken()
  .then(() => resetAndLoad())
  .catch(() => location.assign("login.html"));

/*
const productsService = new ProductsService();
const container = document.getElementById(
  "products-container"
) as HTMLDivElement;
const search = document.getElementById("search") as HTMLInputElement;
const cardTemplate = document.getElementById(
  "product-template"
) as HTMLTemplateElement;

let products: Product[] = [];

function addProduct(product: Product): void {
  const card = (cardTemplate.content.cloneNode(true) as DocumentFragment)
    .firstElementChild as HTMLDivElement;

  const formattedPrice = Intl.NumberFormat("en-US", {
    currency: "EUR",
    style: "currency",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(product.price);

  card.querySelector(".card-img-top")?.setAttribute("src", product.mainPhoto);
  card.querySelector(".card-title")?.append(product.title);
  card.querySelector(".card-text")?.append(product.description);
  card.querySelector(".category")?.append(product.category.name);
  card.querySelector(".price")?.append(formattedPrice);

  card.querySelector(".btn-delete")?.addEventListener("click", async () => {
    await productsService.delete(product.id);
    card.remove();
  });

  container.append(card);
}

function replaceProducts(products: Product[]): void {
  container.replaceChildren(); // Vaciamos el contenido
  products.forEach((p) => addProduct(p));
}

productsService.getAll().then((respProducts) => {
  products = respProducts;
  replaceProducts(products);
});

search.addEventListener("input", () => {
  const filteredProducts = products.filter(
    (p) =>
      p.title.toLocaleUpperCase().includes(search.value.toLocaleUpperCase()) ||
      p.description
        .toLocaleUpperCase()
        .includes(search.value.toLocaleUpperCase())
  );
  replaceProducts(filteredProducts);
});
*/
