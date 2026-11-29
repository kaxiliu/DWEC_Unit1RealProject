# Análisis

## 1. Herramientas y modelos

| Campo | Proyecto estándar (exercise5) | Proyecto 100 % IA (sanvipop-ai) |
|---|---|---|
| Entorno | VS Code | VS Code |
| Agente | Antigravity | Antigravity |
| Modelo | Gemini 4 Hydrogen (Medium) | GPT-OSS 120B (Medium) |

---

## 2. Metodología

He probado dos formas diferentes de utilizar un agente de IA en el mismo proyecto de marketplace (SanviPop).

**Proyecto estándar.** Es el proyecto que fui desarrollando durante la unidad. En este caso, utilicé la IA para dos tareas:

1. Analizar el código existente y crear un archivo `AGENTS.md` con las convenciones y prácticas que ya se utilizaban en el proyecto. Si no había una práctica común, debía indicarlo.
2. Crear `ratings.html` y `src/ratings.ts`, utilizando como referencia `AGENTS.md`, las clases e interfaces existentes y una página que ya estaba terminada (`index.html` / `index.ts`).

**Proyecto 100 % IA.** Creé una carpeta nueva que solo contenía el archivo `README.md`, con la información de los endpoints de la API. El agente tuvo que desarrollar el frontend desde cero y después completar las funciones que faltaban. No le proporcioné código ni plantillas del proyecto original. Cuando aparecían errores, se los indicaba mediante nuevos prompts, sin modificar directamente el código.

**Pruebas.** Probé los endpoints con Postman y, cuando fue posible, también desde la propia página. Para organizar los resultados, clasifiqué los problemas como `OK`, `Servidor`, `Frontend`, `Datos` o `No ejecutable` (cuando la aplicación no compilaba o no se podía mostrar correctamente).

---

## 3. Prompts utilizados

Los prompts completos se encuentran en el anexo. Aquí dejo las referencias principales:

**Proyecto estándar**

- `\Unit 1 Real Project\exercise5\prompt.txt`

**Proyecto 100 % IA**

- `\Unit 1 Real Project\sanvipop-ai\prompt.txt`

---

## 4. Análisis del código generado

### 4.1 Proyecto estándar

**Estructura.** Este proyecto mantiene la misma organización que hemos utilizado durante la unidad: las páginas HTML están en la raíz, sus archivos TypeScript están dentro de `src/`, los servicios se encuentran en `src/classes` y los tipos en `src/interfaces`.

**Sobre los archivos `ratings.html` y `src/ratings.ts`:**

El código sigue bastante bien la forma de trabajar del resto del proyecto y utiliza las clases y métodos que ya existían, como `RatingsService` y `AuthService.checkToken`.

Un problema que he observado es que las fotos de perfil de las valoraciones aparecen algo desalineadas respecto al resto de la tarjeta. Todavía queda pendiente revisar y corregir este detalle. Puede estar relacionado con las clases de Bootstrap o con los estilos de `.rating-photo` en `style.css`, aunque habría que comprobarlo.

### 4.2 Proyecto 100 % IA

**Estructura.** En este caso, el agente creó una carpeta `frontend/` utilizando React, React Router y un módulo `api`. Es decir, eligió una estructura diferente a la del proyecto original, que utiliza TypeScript, páginas HTML y clases de servicio.

**Errores encontrados durante las pruebas:**

| # | Archivo | Error encontrado | Tipo |
|---|---|---|---|
| 1 | `package.json` (raíz) | No se encontraba el archivo `package.json` en la carpeta de ejecución (ENOENT). | Estructura |
| 2 | `frontend/package.json` | El JSON tenía un error de sintaxis: faltaba una coma o una llave (línea 10). | Sintaxis |
| 3 | `src/App.tsx` | `Identifier 'Register' has already been declared` (línea 10). | Duplicado |
| 4 | `src/components/ProductDetail.tsx` | `Identifier 'api' has already been declared` (línea 151), además de imports colocados después de `export default`. | Duplicado / orden |
| 5 | `src/components/Login.tsx` | `Identifier 'api' has already been declared` (línea 56). | Duplicado |
| 6 | `src/components/Ratings.tsx` | `'return' outside of function` (línea 73). | Sintaxis |
| 7 | `src/components/Ratings.tsx` | `Identifier 'ratings' has already been declared` (línea 18). | Duplicado |
| 8 | `src/components/Ratings.tsx` | Error al renderizar un elemento `<li>` al entrar en `/ratings`. No se pudo identificar el mensaje exacto de la excepción. | Ejecución |

**Respuestas del agente.** Durante el proceso le pedí varias veces que corrigiera los errores. En algunas ocasiones respondió que el problema ya estaba solucionado, pero al volver a ejecutar la aplicación el error seguía apareciendo. Esto demuestra que no siempre comprobaba si los cambios que decía haber hecho funcionaban realmente.

**Cosas que no se pudieron comprobar.** En sus respuestas, el agente también mencionó algunas funciones y herramientas, como Axios y el comando `npm run devtools`. Sin embargo, no llegué a comprobar que todo funcionara correctamente, así que no las considero resultados confirmados.

---

## 5. Diferencias principales

| Criterio | Proyecto estándar | Proyecto 100 % IA |
|---|---|---|
| Información proporcionada al agente | README, AGENTS.md y código existente | Solo README |
| Estructura | Páginas HTML, `src/`, clases e interfaces | Carpeta `frontend/` con React |
| Uso de clases de servicio | Sí, utiliza las del proyecto | No consta; utiliza un módulo `api` |
| Errores de compilación | No se registraron durante la generación | 6 errores de sintaxis o duplicados |
| Cumplimiento de las reglas | Sí | No se pudo comprobar completamente |
| Correcciones | Se pudieron realizar | Varios intentos, pero sin resolver el problema |

---

## 6. Efecto del contexto (AGENTS.md y código existente)

### Comparación de los dos proyectos

Al revisar los archivos `ratings.html` y `ratings.ts` del proyecto estándar, he visto que siguen bastante bien las indicaciones de `AGENTS.md` y del prompt.

Por ejemplo, utilizan `RatingsService`, `AuthService.checkToken` para comprobar la autenticación y redirigir a `login.html`, `cloneNode` y `firstElementChild` para trabajar con `<template>`, además de `textContent`, `classList.toggle("d-none", …)` e `Intl.DateTimeFormat("es-ES")`. También mantienen la misma barra de navegación que el resto de páginas.

Aun así, hay algunos detalles que se podrían mejorar, como el tipado con `responses.ts` y algunas funciones adicionales que no se habían pedido, por ejemplo, el avatar por defecto y `resolvePhotoUrl`.

Por otro lado, el proyecto 100 % IA no llegó a mostrar la página correctamente, así que no pude comparar visualmente los dos resultados. En este caso, la comparación se basa en los archivos generados, los errores encontrados y las diferencias en la estructura de los proyectos.

### Conclusión

Por lo que he podido comprobar, tener contexto, como `AGENTS.md` y el código que ya existe, parece ayudar bastante a que la IA genere un resultado más coherente con el proyecto.

En el proyecto estándar, la IA siguió las convenciones que ya se utilizaban durante la unidad. En cambio, en el proyecto sin contexto, eligió una arquitectura diferente y tuvo bastantes problemas hasta el punto de no conseguir una aplicación funcional.

De todas formas, esta conclusión es provisional, porque solo he probado un caso con cada proyecto y tampoco he podido separar completamente la influencia del contexto de la influencia del modelo utilizado.

---

## 7. Problemas del README frente a fallos de implementación

Durante las pruebas también encontré algunos problemas relacionados con la propia documentación de la API, así que no todos los errores se pueden atribuir directamente a la IA.

- `GET /products`: el README decía que, si no se enviaban parámetros, se devolverían los productos en venta, pero el resultado de `status=selling` sin `user` fue diferente durante las pruebas.
- `PUT /products/:id`: aparecen tres cuerpos diferentes para una misma ruta. Esto puede confundir al agente y hacer que implemente solo una de las variantes.
- `POST /ratings`: requiere que el producto esté vendido y que el usuario sea el comprador o el vendedor. Estas condiciones se aclararon después de realizar las pruebas.
- `GET /ratings/user/:id`: no se pudo comprobar completamente la estructura de la respuesta con un usuario que tuviera valoraciones.

**Diferencia entre los problemas.** Algunos fallos pueden venir de que el README no explica la API con suficiente claridad. Sin embargo, otros, como los errores de sintaxis, las declaraciones duplicadas, los imports mal colocados y los errores de ejecución, son problemas del propio código generado. La mayoría de los errores registrados en el apartado 4.2 pertenecen a esta segunda categoría.

---

## 8. Reflexión

**¿Qué ha necesitado intervención humana?**

En el proyecto estándar, queda pendiente revisar el problema de alineación de las fotos de perfil en las valoraciones. En el proyecto 100 % IA, tuve que ir indicando los errores al agente mediante nuevos prompts, ya que la aplicación no llegó a funcionar correctamente. En ningún momento corregí el código manualmente.

**Errores que he visto varias veces durante el proceso:**

- Duplicar imports y declaraciones, como `Register`, `api` y `ratings`.
- Colocar los imports después de `export default`.
- Generar archivos de configuración con errores de sintaxis, como ocurrió con `package.json`.
- Decir que un error estaba solucionado cuando seguía apareciendo.
- Dar por terminadas funciones que realmente no se habían podido probar.

**Limitaciones del análisis:**

- Solo he probado un caso por proyecto y no he repetido las pruebas con otros modelos.
- Los modelos utilizados en los dos proyectos no son los mismos, por lo que no puedo separar completamente la influencia del modelo y la del contexto.
- No tengo registrado exactamente el número de intentos de corrección de cada error.

Por tanto, los resultados sirven para comparar estos dos casos concretos, pero no para afirmar que siempre se obtendrán los mismos resultados al trabajar con o sin contexto.