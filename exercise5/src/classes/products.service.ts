import { SERVER } from "../constants.ts";
import { Http } from "./http.ts";

import type {
  ProductsResponse,
  SingleProductResponse,
} from "../interfaces/responses.ts";
import type { Product, ProductPost } from "../interfaces/product.ts";

export interface ProductsFilter {
  page: number;
  sort: string;
  search: string;
  user?: number;
  status?: string;
}

export class ProductsService {
  #http = new Http();

  async getAll(): Promise<Product[]> {
    const resp = await this.#http.get<ProductsResponse>(`${SERVER}/products`);
    return resp.products;
  }

  async post(product: ProductPost): Promise<Product> {
    const resp = await this.#http.post<SingleProductResponse, ProductPost>(
      `${SERVER}/products`,
      product
    );
    return resp.product;
  }

  async delete(id: number): Promise<void> {
    await this.#http.delete(`${SERVER}/products/${id}`);
  }

  async get(id: number): Promise<Product> {
    const resp = await this.#http.get<SingleProductResponse>(
      `${SERVER}/products/${id}`
    );
    return resp.product;
  }

  //Use URLSearchParams to build the request URL with search parameters(page, search, sort)
  async getPage(filter: ProductsFilter): Promise<ProductsResponse> {
    const params = new URLSearchParams({
      page: String(filter.page),
      sort: filter.sort,
      search: filter.search,
    });
    if (filter.user !== undefined) params.append("user", String(filter.user));
    if (filter.status) params.append("status", filter.status);

    return this.#http.get<ProductsResponse>(
      `${SERVER}/products?${params.toString()}`
    );
  }

  //Product details page
  async bookmark(id: number): Promise<void> {
    await this.#http.post<void, undefined>(
      `${SERVER}/products/${id}/bookmarks`
    );
  }

  async unbookmark(id: number): Promise<void> {
    await this.#http.delete(`${SERVER}/products/${id}/bookmarks`);
  }

  async buy(id: number): Promise<void> {
    await this.#http.put<void, undefined>(`${SERVER}/products/${id}/buy`);
  }
}
