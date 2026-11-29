import { SERVER } from "../constants.ts";
import type { Rating, RatingInsert } from "../interfaces/rating.ts";
import type { RatingsResponse } from "../interfaces/responses.ts";
import { Http } from "./http.ts";

export class RatingsService {
  #http = new Http();

  post(rating: RatingInsert): Promise<void> {
    return this.#http.post<void, RatingInsert>(`${SERVER}/ratings`, rating);
  }

  async getMine(): Promise<Rating[]> {
    const resp = await this.#http.get<RatingsResponse>(
      `${SERVER}/ratings/user/me`
    );
    return resp.ratings;
  }
}
