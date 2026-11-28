import { SERVER } from "../constants.ts";
import type { RatingInsert } from "../interfaces/rating.ts";
import { Http } from "./http.ts";

export class RatingsService {
  #http = new Http();

  post(rating: RatingInsert): Promise<void> {
    return this.#http.post<void, RatingInsert>(`${SERVER}/ratings`, rating);
  }
}
