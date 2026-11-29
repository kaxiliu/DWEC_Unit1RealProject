|Campo|Valor|
|---|---|
| Entorno| 	VS Code
| Agente | 	Antigravity
| Modelo | GPT-OSS 120B (Medium)



# SanviPop API — Registro de pruebas

Servicios en http://localhost:3000

Todos los endpoints excepto `/auth/*` requieren `Authorization: Bearer <token>`.

**Leyenda**
- **Postman**: resultado al probar el endpoint directamente en Postman.
- **Página**: resultado al usar la funcionalidad en `localhost:5173`.
- **Atribución**: `OK` (funciona), `Servidor` (falla el servidor), `Frontend` (falla la página aunque Postman funcione), `Datos` (fallo por datos de prueba, no por el código).

## Resumen

| Endpoint | Postman | Página | Atribución |
|---|---|---|---|
| POST /auth/login | Sí | Funciona | OK |
| POST /auth/google | 401 (token caducado) | No ejecutable | Datos |
| POST /auth/facebook | 401 (token caducado) | No ejecutable | Datos |
| POST /auth/register | 400 (email duplicado) | Funciona solo con base64 manual | Frontend |
| GET /auth/validate | 204 | Funciona | OK |
| GET /categories | Sí | No funciona | Frontend |
| GET /products | Sí | No funciona en la página* | Frontend |
| GET /products/:id | Sí | Funciona | OK |
| POST /products | Sí | Bad Request | Frontend** |
| PUT /products/:id | 403 (producto ajeno) | No ejecutable | Datos |
| POST /products/:id/photos | 403 (producto ajeno) | No ejecutable | Datos |
| DELETE /products/:id/photos/:photoId | 204 | No ejecutable | OK (solo Postman) |
| POST /products/:id/bookmarks | Sí | Funciona | OK |
| DELETE /products/:id/bookmarks | Sí | Funciona | OK |
| PUT /products/:id/buy | 204 | No ejecutable | OK (solo Postman) |
| DELETE /products/:id | No ejecutable | No ejecutable | Pendiente |
| GET /users/me | Sí | No funciona | Frontend |
| GET /users/:id | Sí | No funciona | Frontend |
| GET /users/name/:name | Sí | No funciona | Frontend |
| PUT /users/me | Sí | Funciona | OK |
| PUT /users/me/photo | Sí | Funciona | OK |
| PUT /users/me/password | 204 | No funciona | Frontend |
| POST /ratings | 404 (producto no encontrado) | Funciona, pero devuelve JSON*** | Datos / revisar |
| GET /ratings/user/me | Sí | No funciona | Frontend |
| GET /ratings/user/:id | Sí | No funciona | Frontend |

\* Postman devuelve la lista, pero `localhost:5173` no la muestra: el fallo está en el código del frontend.
\** Revisar el cuerpo que envía la página; el `message` de la respuesta indica qué campo falla.
\*** Aclarar qué significa "devuelve JSON" (¿se muestra el JSON crudo en la página o un error?).

---

## Auth

### POST /auth/login
- Postman: Sí
- Página: Funciona
- Atribución: OK

### POST /auth/google
- Postman: 401 `{ "error": "Google login failed" }`
- Página: no ejecutable
- Atribución: Datos. El token de la colección está caducado; el servidor responde correctamente.

### POST /auth/facebook
- Postman: 401 `{ "error": "Facebook login failed" }`
- Página: no ejecutable
- Atribución: Datos. Mismo motivo que Google.

### POST /auth/register
- Postman: 400 `"Email test2@test.com is already present in the database"`
- Página: funciona solo si se escribe la URL base64 a mano.
- Atribución: Frontend. El formulario no convierte el archivo seleccionado a base64 con `FileReader`.
- Nota: el 400 por email duplicado es el comportamiento esperado del servidor. Para probar el registro completo, usa un email nuevo.

### GET /auth/validate
- Postman: 204 No Content
- Página: funciona
- Atribución: OK

---

## Categories

### GET /categories
- Postman: Sí
- Página: no funciona
- Atribución: Frontend

---

## Products

### GET /products
- Postman: Sí
- Página: no muestra la lista
- Atribución: Frontend

### GET /products/:id
- Postman: Sí
- Página: funciona
- Atribución: OK

### POST /products
- Postman: Sí
- Página: Bad Request
- Atribución: Frontend. Revisar el body que envía la página y el mensaje de error.

### PUT /products/:id
- Postman: 403 `"You can't modify a product that is not yours"`
- Página: no ejecutable
- Atribución: Datos. El producto 437 no pertenece al usuario de Postman. Usa un producto propio para probar.
- Pendiente: probar los tres bodies por separado (información, estado `{status: 3, soldTo}` y foto principal `{mainPhoto}`).

### POST /products/:id/photos
- Postman: 403 `"You can't modify a product that is not yours"`
- Página: no ejecutable
- Atribución: Datos. Mismo motivo que PUT.

### DELETE /products/:id/photos/:photoId
- Postman: 204
- Página: no ejecutable
- Atribución: OK en el servidor. Falta probarlo en la página.

### POST /products/:id/bookmarks
- Postman: Sí
- Página: funciona
- Atribución: OK

### DELETE /products/:id/bookmarks
- Postman: Sí
- Página: funciona
- Atribución: OK

### PUT /products/:id/buy
- Postman: 204
- Página: no ejecutable
- Atribución: OK en el servidor. Falta probarlo en la página.

### DELETE /products/:id
- Postman: no ejecutable
- Página: no ejecutable
- Atribución: Pendiente. Usa un producto propio de prueba.

---

## Users

### GET /users/me
- Postman: Sí
- Página: no funciona
- Atribución: Frontend

### GET /users/:id
- Postman: Sí
- Página: no funciona
- Atribución: Frontend

### GET /users/name/:name
- Postman: Sí
- Página: no funciona
- Atribución: Frontend. Puede que la página no tenga esta funcionalidad; confirmar con el README.

### PUT /users/me
- Postman: Sí
- Página: funciona
- Atribución: OK

### PUT /users/me/photo
- Postman: Sí
- Página: funciona
- Atribución: OK

### PUT /users/me/password
- Postman: 204
- Página: no funciona
- Atribución: Frontend. El servidor acepta el cambio, así que la página no lo envía o no lo muestra bien.

---

## Ratings

### POST /ratings
- Postman: 404 `"Product not