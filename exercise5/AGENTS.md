# AGENTS.md — Guía de desarrollo para SanviPop

Este documento recoge las convenciones reales observadas en el código fuente actual del proyecto para mantener la coherencia técnica y de estilo en futuras modificaciones.

---

## 1. Descripción del proyecto

- **Nombre y finalidad**: **SanviPop**, aplicación web tipo marketplace de compraventa de productos entre usuarios (listado paginado con búsqueda y ordenación, publicación de productos, detalle con mapa de ubicación del vendedor, favoritos, compra, valoraciones de transacción y gestión de perfil).
- **Stack tecnológico**:
  - **TypeScript** (`~6.0.2`, configuración en `tsconfig.json`).
  - **Vite** (`^8.3.8`, empaquetado multipágina definido en `vite.config.js`).
  - **Bootstrap** (`^5.3.8`) y **Bootstrap Icons** (`^1.13.2`), importados en `style.css`.
  - **OpenLayers** (`ol` `^10.11.0`), utilizado en `src/classes/map-service.ts` junto con `node_modules/ol/ol.css` en `style.css`.
  - **ESLint** (`^10.12.0` con `@eslint/js` y `typescript-eslint` `^8.71.1`, configurado en `eslint.config.ts`).
  - **Prettier** (`^3.9.10`, configurado en `.prettierrc`).
- **Dirección del servicio backend**: `http://localhost:3000`, centralizada en `src/constants.ts`:

```ts
// src/constants.ts
export const SERVER = "http://localhost:3000";
```

---

## 2. Estructura de directorios

### Raíz del proyecto
- `index.html`: página principal con barra de navegación, buscador, selector de ordenación, contenedor de tarjetas y `<template id="productTemplate">`. Carga `src/index.ts`.
- `login.html`: formulario de inicio de sesión (`#form-login`). Carga `src/login.ts`.
- `register.html`: formulario de registro (`#form-register`) con latitud/longitud y previsualización de avatar. Carga `src/register.ts`.
- `add-product.html`: formulario de creación de producto (`#newProduct`). Carga `src/add-product.ts`.
- `product-detail.html`: ficha de producto, botones de acción, bloque de transacción/valoraciones (`#ratingTemplate`) y mapa (`#map`). Carga `src/product-detail.ts`.
- `profile.html`: vista y edición de perfil, contraseña, avatar, enlaces a listados filtrados y contenedor `#map`. Carga `src/profile.ts`.
- `ratings.html`: archivo HTML vacío actualmente.
- `style.css`: estilos globales; importa `bootstrap`, `bootstrap-icons` y `node_modules/ol/ol.css`, además de reglas propias para tarjetas, `#map`, `:user-invalid` y `.star-rating`.
- `package.json`, `tsconfig.json`, `vite.config.js`, `eslint.config.ts`, `.prettierrc`: configuración de scripts, compilación TypeScript, entradas de Vite, reglas ESLint y formato Prettier.

### `public/` y `src/assets/`
- `public/`: archivos estáticos servidos directamente (`favicon.svg`, `icons.svg`).
- `src/assets/`: recursos gráficos del proyecto (`hero.png`, `typescript.svg`, `vite.svg`).

### `src/` (constantes y scripts de página)
- `src/constants.ts`: constantes globales (`SERVER`, `API_KEY`).
- `src/index.ts`: lógica de la página principal (comprobación de sesión, paginación, filtrado, renderizado de tarjetas y borrado de productos).
- `src/login.ts`: inicio de sesión, obtención opcional de geolocalización y redirección si ya hay sesión válida.
- `src/register.ts`: registro de usuario, validación de emails coincidentes, previsualización de imagen y captura de geolocalización.
- `src/add-product.ts`: publicación de productos (validación de sesión, carga de categorías, lectura de imagen en Base64 y envío).
- `src/new-product.ts`: script alternativo/previo de creación de producto (no referenciado en ningún `.html` ni en `vite.config.js`).
- `src/product-detail.ts`: detalle de producto, favoritos, compra, borrado, mapa con OpenLayers y envío/pintado de valoraciones.
- `src/profile.ts`: carga del perfil propio o de otro usuario (`?id=`), edición de datos, cambio de contraseña, subida de avatar y enlaces filtrados.

### `src/classes/` (servicios y utilidades)
- `src/classes/http.ts` (`Http`): cliente HTTP sobre `fetch` con inyección de token Bearer desde `localStorage`, control de `!resp.ok` y respuesta vacía en HTTP `204`.
- `src/classes/auth-service.ts` (`AuthService`): login, registro, validación de token y cierre de sesión (`localStorage`).
- `src/classes/products.service.ts` (`ProductsService` y `ProductsFilter`): consulta paginada/filtrada, detalle, creación, borrado, favoritos y compra de productos.
- `src/classes/user-service.ts` (`UserService`): consulta de perfil (`/users/me` o `/users/:id`) y actualización de perfil, foto y contraseña.
- `src/classes/categories.service.ts` (`CategoriesService`): obtención de las categorías disponibles.
- `src/classes/ratings-service.ts` (`RatingsService`): envío de valoraciones de transacciones.
- `src/classes/map-service.ts` (`MapService`): inicialización de mapa OpenLayers (`View`, `Map`, `TileLayer` OSM, `VectorLayer`) y creación de marcadores circulares.
- `src/classes/my-geolocation.ts` (`MyGeolocation`): envoltorio `Promise` sobre `navigator.geolocation.getCurrentPosition`.

### `src/interfaces/` (contratos de tipos)
- `src/interfaces/category.ts`: interfaz `Category`.
- `src/interfaces/coordinates.ts`: interfaz `Coordinates`.
- `src/interfaces/photo.ts`: interfaz `Photo`.
- `src/interfaces/product.ts`: tipo `Status` e interfaces `ProductPost`, `ProductInsert`, `TransactionRating`, `Product` (contiene también `ProductsResponse` y `SingleProductResponse` definidas igualmente en `responses.ts`).
- `src/interfaces/rating.ts`: interfaces `RatingInsert` y `Rating`.
- `src/interfaces/responses.ts`: interfaces de respuesta del backend (`CategoriesResponse`, `ProductsResponse`, `SingleProductResponse`, `TokenResponse`, `UserResponse`, `UsersResponse`, `PhotoResponse`, `RatingsResponse`, `SingleRatingResponse`).
- `src/interfaces/user.ts`: interfaces de usuario y formularios (`LoginData`, `RegisterData`, `User`, `UserProfileEdit`, `UserPhotoEdit`, `UserPasswordEdit`).

---

## 3. Estilo de código

### Convenciones de nombres
- **Variables y funciones**: `camelCase` (`authService`, `photoBase64`, `loadImage`, `createCard`).
- **Constantes globales**: `UPPER_SNAKE_CASE` (`SERVER`, `API_KEY` en `src/constants.ts`).
- **Clases e interfaces**: `PascalCase` (`ProductsService`, `MapService`, `ProductPost`, `TokenResponse`).
- **Archivos HTML y scripts de página**: `kebab-case` (`add-product.html`, `product-detail.html`, `add-product.ts`, `product-detail.ts`).
- **Archivos en `src/interfaces/`**: una sola palabra en minúsculas (`category.ts`, `product.ts`, `responses.ts`).
- **Archivos en `src/classes/`**: **Sin práctica unificada** en el separador de palabras. Conviven nombres con guion (`auth-service.ts`, `user-service.ts`, `ratings-service.ts`, `map-service.ts`, `my-geolocation.ts`) y con punto (`products.service.ts`, `categories.service.ts`), siempre en minúsculas.

```ts
// src/add-product.ts
const authService = new AuthService();
let photoBase64 = "";
async function sendForm(event: Event): Promise<void> { /* ... */ }
```

### Campos privados
Se utilizan campos privados nativos de ECMAScript con `#` (sin el modificador `private` de TypeScript):

```ts
// src/classes/products.service.ts
export class ProductsService {
  #http = new Http();
```

```ts
// src/classes/map-service.ts
export class MapService {
  #map;
  #view;
  #vectorLayer;
```

### Obtención de elementos del DOM
- Para elementos identificados por `id` se usa `document.getElementById("...") as HTML...Element`:

```ts
// src/index.ts
const container = document.getElementById(
  "productsContainer"
) as HTMLDivElement;
const cardTemplate = document.getElementById(
  "productTemplate"
) as HTMLTemplateElement;
```

- Para subelementos dentro de tarjetas o contenedores se usa `querySelector` / `querySelector<T>`:

```ts
// src/index.ts
const productLink =
  card.querySelector<HTMLAnchorElement>(".product-img-link");
```

- **Obtención de campos de formulario**: **Sin práctica unificada**. Según la página, se emplean distintos mecanismos:
  - `form.elements.namedItem(...) as HTMLInputElement` en `src/profile.ts`:

```ts
// src/profile.ts
const form = profileForm.querySelector("form") as HTMLFormElement;
const nameInput = form.elements.namedItem("name") as HTMLInputElement;
```

  - `new FormData(form)` en `src/login.ts`, `src/register.ts`, `src/add-product.ts`, `src/product-detail.ts` y `src/new-product.ts`:

```ts
// src/login.ts
const formData = new FormData(form);
const loginData: LoginData = {
  email: formData.get("email")?.toString() ?? "",
  password: formData.get("password")?.toString() ?? "",
};
```

  - Referencias directas por `id` (`document.getElementById("email") as HTMLInputElement` en `src/register.ts`) o acceso por propiedad del formulario (`newProductForm.image as HTMLInputElement` en `src/new-product.ts`).

### Requisitos de tipado
- `eslint.config.ts` prohíbe explícitamente `any` (`"@typescript-eslint/no-explicit-any": "error"`) y activa advertencias para operaciones inseguras (`no-unsafe-assignment`, `no-unsafe-member-access`, `no-unsafe-call`, `no-unsafe-return`, `no-unsafe-argument`), tipos de retorno explícitos (`explicit-function-return-type: "warn"`) e importaciones de tipo (`consistent-type-imports: "warn"`, alineado con `"verbatimModuleSyntax": true` en `tsconfig.json`).
- Los tipos de dominio y respuestas se declaran como `interface` en `src/interfaces/` y se importan con `import type`:

```ts
// src/add-product.ts
import type { ProductPost } from "./interfaces/product.ts";
```

### Idioma de los comentarios
**Sin práctica unificada**: en el proyecto conviven comentarios en **español** y en **inglés**, en ocasiones dentro del mismo archivo:

```ts
// src/classes/auth-service.ts
/* Registra usuario */
// ...
logout(): void {
  // Just remove the token from localStorage
  localStorage.removeItem("token");
}
```

### Configuración de Prettier
Definida en `.prettierrc`:
- `"singleQuote": false` → comillas dobles (`"`).
- `"semi": true` → punto y coma obligatorio.
- `"trailingComma": "es5"` → coma final estilo ES5 en objetos y arrays multilínea.
- `"tabWidth": 2` → indentación de 2 espacios.
- `"bracketSpacing": true` → espacios interiores en llaves (`{ latitude, longitude }`).
- `"arrowParens": "avoid"` → sin paréntesis cuando una función flecha tiene un único parámetro sin anotación de tipo.

```ts
// src/add-product.ts
categories.forEach(c =>
  categorySelect.append(new Option(c.name, String(c.id)))
);
```

---

## 4. Convenciones de arquitectura

### Capa de servicios
Cada clase en `src/classes/` encapsula un grupo de endpoints sobre `SERVER` usando `#http = new Http()`:
- `ProductsService` (`src/classes/products.service.ts`): gestiona `/products` (`GET /products`, `GET /products?page=...&sort=...&search=...`, `GET /products/:id`, `POST /products`, `DELETE /products/:id`, `POST /products/:id/bookmarks`, `DELETE /products/:id/bookmarks`, `PUT /products/:id/buy`).
- `UserService` (`src/classes/user-service.ts`): gestiona `/users` (`GET /users/me`, `GET /users/:id`, `PUT /users/me`, `PUT /users/me/photo`, `PUT /users/me/password`).
- `AuthService` (`src/classes/auth-service.ts`): gestiona `/auth` (`POST /auth/login`, `POST /auth/register`, `GET /auth/validate`) y la eliminación del token en `logout()`.
- `RatingsService` (`src/classes/ratings-service.ts`): gestiona `/ratings` (`POST /ratings`).
- `CategoriesService` (`src/classes/categories.service.ts`): gestiona `/categories` (`GET /categories`).

```ts
// src/classes/user-service.ts
async getProfile(id?: number): Promise<User> {
  const url =
    id === undefined ? `${SERVER}/users/me` : `${SERVER}/users/${id}`;
  const resp = await this.#http.get<UserResponse>(url);
  return resp.user;
}
```

### Separación entre scripts de página y red
Los scripts de página (`src/*.ts`) solo leen el DOM, invocan métodos de los servicios y renderizan resultados en la interfaz; toda llamada a `fetch` está aislada en `Http.ajax`:

```ts
// src/index.ts (llama al servicio, nunca a fetch)
const resp = await productsService.getPage({
  page,
  sort: state.sort,
  search: state.search,
  user: state.user,
  status: state.status,
});
```

### Uso de los genéricos de `Http`
En `src/classes/http.ts`, `get<T>` y `delete<T>` reciben el tipo de la respuesta esperada (`Promise<T>`), mientras que `post<T, U>` y `put<T, U>` tipan la respuesta (`T`) y el cuerpo enviado (`U`):

```ts
// src/classes/auth-service.ts
const resp = await this.#http.post<TokenResponse, LoginData>(
  `${SERVER}/auth/login`,
  userLogin
);
```

```ts
// src/classes/products.service.ts
return this.#http.get<ProductsResponse>(
  `${SERVER}/products?${params.toString()}`
);
```

Cuando la operación no envía cuerpo o no espera datos de retorno, se parametriza con `void` y `undefined`:

```ts
// src/classes/products.service.ts
await this.#http.post<void, undefined>(
  `${SERVER}/products/${id}/bookmarks`
);
```

### Comprobación de sesión
**Sin práctica unificada** en todas las páginas privadas:
- En `src/index.ts` y `src/add-product.ts`, al arrancar la página se llama a `authService.checkToken()` y se redirige a `login.html` en el `.catch(...)`:

```ts
// src/index.ts
authService
  .checkToken()
  .then(() => resetAndLoad())
  .catch(() => location.assign("login.html"));
```

- En `src/login.ts` se aplica la comprobación inversa: si `checkToken()` tiene éxito, redirige a `index.html`:

```ts
// src/login.ts
authService
  .checkToken()
  .then(() => location.assign("index.html"))
  .catch(console.error);
```

- Sin embargo, `src/profile.ts`, `src/product-detail.ts` y `src/new-product.ts` no llaman a `authService.checkToken()` al cargar la página (y `src/register.ts` es pública).

---

## 5. Errores y asincronía

### Uso de `async/await` y `.then/.catch`
**Sin práctica unificada**:
- Los servicios usan `async/await` (salvo `RatingsService.post`, que devuelve directamente la `Promise`).
- En los scripts de página, las funciones declaradas suelen usar `async/await` con `try/catch`, mientras que la inicialización al nivel superior y varios manejadores encadenados usan `.then(...).catch(...)`:

```ts
// src/product-detail.ts (async/await)
async function getProduct(): Promise<void> {
  const product = await productsService.get(productId);
  currentProduct = product;
  // ...
}

// src/product-detail.ts (.then/.catch)
productsService
  .buy(currentProduct.id)
  .then(() => getProduct())
  .catch(error => {
    console.error(error);
    alert("Could not buy the product.");
  });
```

### Llamadas asíncronas de nivel superior y en eventos
Para evitar promesas sin capturar y cumplir las reglas de ESLint (`@typescript-eslint/no-misused-promises` con `checksVoidReturn: false`), las llamadas asíncronas de nivel superior y las invocaciones desde callbacks síncronos terminan en `.catch(console.error)` o en un `.catch(...)` específico (única excepción observada: `src/new-product.ts`, que no está enlazado en ningún HTML):

```ts
// src/profile.ts
form.addEventListener("submit", event => {
  saveProfile(event).catch(console.error);
});

loadUser().catch(console.error);
```

### Avisos al usuario y manejo de mensajes de error
- Los avisos e informes de error al usuario se muestran con `alert(...)` (y confirmaciones de acciones como borrar o comprar con `confirm(...)` en `src/index.ts` y `src/product-detail.ts`).
- **Tratamiento de los mensajes de error en `catch`**: **Sin práctica unificada**. `Http.ajax` lanza el JSON devuelto por el servidor (`if (!resp.ok) throw await resp.json();`), y cada página lo gestiona de forma distinta:
  - Mensaje fijo junto con `console.error(error)` (`src/profile.ts`, `src/product-detail.ts`, `src/index.ts`).
  - Aserción a la forma del objeto de error del backend (`src/login.ts`, `src/register.ts`) o comprobación `instanceof Error` (`src/add-product.ts`):

```ts
// src/login.ts
} catch (error) {
  const serverError = error as { error?: string };
  errorInfo.textContent = serverError.error ?? "Login failed.";
  alert(errorInfo.textContent);
}
```

```ts
// src/register.ts
} catch (error) {
  const { message } = error as { message?: string | string[] };
  alert(message?.toString() ?? "Registration failed. Please try again.");
}
```

- Para validación de campos e imágenes en formularios se usa además la API nativa `setCustomValidity(...)` junto con `reportValidity()`.

---

## 6. Plantillas y renderizado

### Clonación de tarjetas con `<template>`
Las tarjetas dinámicas se generan clonando un `<template>` mediante `content.cloneNode(true)`, obteniendo `firstElementChild` y rellenando cada hueco con `querySelector`:

```ts
// src/index.ts
const fragment = cardTemplate.content.cloneNode(true) as DocumentFragment;
const card = fragment.firstElementChild as HTMLElement;
// ...
card.querySelector(".card-text")?.append(product.description);
```

### Inserción segura de texto (prevención de XSS)
No se utiliza `innerHTML` en ningún archivo de `src/`. Todo texto procedente del usuario o de la API se inserta con `textContent` o con `.append(...)` sobre nodos vacíos:

```ts
// src/product-detail.ts
title.textContent = product.title;
description.textContent = product.description;
```

```ts
// src/product-detail.ts
card.querySelector(".rating-comment")?.append(comment);
```

### Mostrar y ocultar elementos
- Cuando la visibilidad depende de una condición booleana de estado, se usa `classList.toggle("d-none", condicion)`:

```ts
// src/index.ts
deleteBtn.classList.toggle("d-none", !product.mine);
// ...
loadMoreBtn.classList.toggle("d-none", state.page >= state.totalPages);
```

- En aperturas y cierres imperativos (formularios modales en línea o previsualizaciones de imagen) también se emplean `classList.add("d-none")` y `classList.remove("d-none")`.

---

## 7. Prohibiciones

1. **No modificar la estructura de los archivos HTML sin confirmación**: los scripts están acoplados a los `id`, clases internas de `<template>`, atributos `name` y marcado Bootstrap existentes.

```ts
// src/product-detail.ts (acoplado a IDs exactos de product-detail.html)
const transactionCard = document.getElementById(
  "transactionCard"
) as HTMLDivElement;
```

2. **No usar `any`**: prohibido con nivel `"error"` en `eslint.config.ts`; en bloques `catch` o respuestas tipadas se emplean interfaces concretas, `unknown` o tipos estructurales.

```ts
// eslint.config.ts
"@typescript-eslint/no-explicit-any": "error",
```

3. **No guardar el token con otro mecanismo distinto de `localStorage`**: la clave `"token"` se lee, escribe y elimina únicamente mediante `localStorage`.

```ts
// src/classes/auth-service.ts
localStorage.setItem("token", resp.accessToken);
// ...
localStorage.removeItem("token");
```

4. **No escribir `fetch` directamente en los scripts de página**: toda comunicación con el backend debe realizarse a través de las clases de servicio y `Http`.

```ts
// src/classes/http.ts (único lugar donde se llama a fetch)
const resp = await fetch(url, { method, headers, body });
```

---

## 8. Comandos de verificación

Definidos en `package.json`:

```json
"scripts": {
  "prestart": "npm run format && npm run test",
  "start": "vite",
  "build": "tsc && vite build",
  "preview": "vite preview",
  "format": "prettier --write --cache --parser typescript \"src/**/*.ts\"",
  "test": "eslint src"
}
```

Orden recomendado tras realizar cambios en `src/`:
1. `npm run format`: aplica formato Prettier a todos los archivos `src/**/*.ts`.
2. `npm run test`: ejecuta `eslint src` para validar reglas de tipado, estilo y promesas (ambos se ejecutan automáticamente antes de `npm start` vía `prestart`).
3. `npm run build`: ejecuta `tsc` (comprobación completa de tipos sin emitir JS) seguido de `vite build` para generar el bundle de todas las páginas declaradas en `vite.config.js`.
