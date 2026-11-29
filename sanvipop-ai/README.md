# SanviPop API

Services are running at http://localhost:3000

All endpoints except `/auth/*` require the header `Authorization: Bearer <token>`.
The token is returned by the login endpoints (`accessToken` field).

Permissions: `PUT` and `DELETE` on a product, and adding or deleting its photos, only work when the product belongs to the authenticated user.

Photo fields (`photo` and `mainPhoto` in request bodies) must be complete data URLs, for example `data:image/png;base64,iVBORw0KGgo...`.

## Auth

### POST /auth/login
Body: `{ "email": string, "password": string, "lat": number, "lng": number }`
Returns: `{ "accessToken": string }`
Errors: 401 `{ "status": 401, "error": "Email or password incorrect" }`

### POST /auth/google
Body: `{ "token": string }` where `token` is the Google id_token (JWT).
Returns: `{ "accessToken": string }`

### POST /auth/facebook
Body: `{ "token": string }` where `token` is the Facebook access token.
Returns: `{ "accessToken": string }`

### POST /auth/register
Body: `{ "name": string, "email": string, "password": string, "lat": number, "lng": number, "photo": string (data URL) }`
Returns: the created user object.
Errors: 400 `{ "statusCode": 400, "message": string[], "error": "Bad Request" }`. The message is an array, for example when the email is already registered.

### GET /auth/validate
Returns 204 No Content if the token is valid, 401 otherwise.

## Categories

### GET /categories
Returns: `{ "categories": [{ "id": number, "name": string }] }`

## Products

### GET /products
Query parameters (all optional):
- `page` (number, page size is 12)
- `sort` (string, e.g. `distance`, `price`, `views`)
- `search` (string)
- `user` (number): filter by user id, combine with `status`
- `status` (string): `sold`, `bought`, `bookmarks`, or `selling` when combined with `user`

Without parameters the endpoint returns products that are on sale.

Returns: `{ "page": number, "total_pages": number, "total_products": number, "products": Product[] }`

Examples:
- `/products?page=1`
- `/products?page=1&sort=price&search=chaqueta`
- `/products?status=bookmarks` (my favorites)
- `/products?user=27&status=bought` (user 27's purchases)

### GET /products/:id
Returns: `{ "product": Product }`

### POST /products
Body: `{ "title": string, "description": string, "price": number, "category": number, "mainPhoto": string (data URL) }`
Returns: `{ "product": Product }`

### PUT /products/:id
Updates a product. The body determines the operation:

- **Update information**: body `{ "title": string, "description": string, "category": number, "price": number }`. Returns the updated product.
- **Update status (sell it)**: body `{ "status": 3, "soldTo": number }`, where `soldTo` is the buyer's user id. Returns the updated product.
- **Set main photo**: body `{ "mainPhoto": number }`, where the value is a photo id, not a URL.

### POST /products/:id/photos
Body: `{ "photo": string (data URL) }`

### DELETE /products/:id/photos/:photoId
Deletes a product photo. Returns 204 No Content.

### POST /products/:id/bookmarks
Adds the product to my favorites. Returns the bookmark result.

### DELETE /products/:id/bookmarks
Removes the product from my favorites. Returns 204 No Content.

### PUT /products/:id/buy
Buys the product. The product becomes sold (status 3). Returns 204 No Content.

### DELETE /products/:id
Deletes a product. Returns 204 No Content.

## Users

### GET /users/me
Returns: `{ "user": User }` with `me: true`.

### GET /users/:id
Returns: `{ "user": User }` with `me: false` unless it is the current user.

### GET /users/name/:name
Searches users whose name matches the string.

### PUT /users/me
Body: `{ "name": string, "email": string }`

### PUT /users/me/photo
Body: `{ "photo": string (data URL) }`
Returns: the new photo info.

### PUT /users/me/password
Body: `{ "password": string }`
Returns: 204 No Content.

## Ratings

### POST /ratings
Body: `{ "rating": number (1-5), "comment": string, "product": number }`
Creates a rating for a product transaction. The product must exist and be sold (status 3), and the authenticated user must be its buyer or seller.

### GET /ratings/user/me
Returns: `{ "ratings": Rating[] }` received by the current user.

### GET /ratings/user/:id
Returns: `{ "ratings": Rating[] }` received by user `:id`.

## Shared types

User: `{ id, name, email, lat, lng, photo, me?, registrationDate? }`

Product: `{ id, title, description, price, status (1 selling, 3 sold), datePublished, numVisits, category: { id, name }, owner: User, soldTo?: User, mainPhoto, photos?, distance, bookmarked, mine, rating? }`

Rating (inside a product): `{ sellerRating, buyerRating, sellerComment, buyerComment, dateTransaction }`.