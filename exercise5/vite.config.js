import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: fileURLToPath(new URL("index.html", import.meta.url)),
        login: fileURLToPath(new URL("login.html", import.meta.url)),
        register: fileURLToPath(new URL("register.html", import.meta.url)),
        "add-product": fileURLToPath(new URL("add-product.html", import.meta.url)),
        "product-detail": fileURLToPath(new URL("product-detail.html", import.meta.url)),
        profile: fileURLToPath(new URL("profile.html", import.meta.url)),
        ratings: fileURLToPath(new URL("ratings.html", import.meta.url)),
      },
    },
  },
});