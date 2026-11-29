import { AuthService } from "./classes/auth-service.ts";
import { RatingsService } from "./classes/ratings-service.ts";
import { SERVER } from "./constants.ts";
import type { Rating } from "./interfaces/rating.ts";

const authService = new AuthService();
const ratingsService = new RatingsService();

const DEFAULT_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48' fill='%23adb5bd'%3E%3Crect width='48' height='48' fill='%23e9ecef'/%3E%3Ccircle cx='24' cy='18' r='8'/%3E%3Cpath d='M10 42c0-7.732 6.268-14 14-14s14 6.268 14 14'/%3E%3C/svg%3E";

function resolvePhotoUrl(photoUrl?: string): string {
  if (!photoUrl) return DEFAULT_AVATAR;
  if (
    photoUrl.startsWith("http://") ||
    photoUrl.startsWith("https://") ||
    photoUrl.startsWith("data:") ||
    photoUrl.startsWith("blob:")
  ) {
    return photoUrl;
  }
  return `${SERVER}${photoUrl.startsWith("/") ? "" : "/"}${photoUrl}`;
}

const ratingsContainer = document.getElementById(
  "ratingsContainer"
) as HTMLDivElement;
const noRatings = document.getElementById("noRatings") as HTMLDivElement;
const ratingTemplate = document.getElementById(
  "ratingTemplate"
) as HTMLTemplateElement;
const logoutLink = document.getElementById("logout") as HTMLAnchorElement;

const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function createRatingCard(rating: Rating): HTMLElement {
  const fragment = ratingTemplate.content.cloneNode(true) as DocumentFragment;
  const card = fragment.firstElementChild as HTMLElement;

  const photo = card.querySelector<HTMLImageElement>(".rating-photo");
  if (photo) {
    photo.src = resolvePhotoUrl(rating.user?.photo);
    photo.alt = rating.user?.name ?? "User avatar";
    photo.addEventListener("error", () => {
      if (photo.src !== DEFAULT_AVATAR) {
        photo.src = DEFAULT_AVATAR;
      }
    });
  }

  const nameEl = card.querySelector<HTMLElement>(".rating-name");
  if (nameEl) {
    nameEl.textContent = rating.user.name;
  }

  const starsCount = Math.max(0, Math.min(5, Math.round(rating.rating)));
  const starsEl = card.querySelector<HTMLElement>(".rating-stars");
  if (starsEl) {
    starsEl.textContent = "★".repeat(starsCount) + "☆".repeat(5 - starsCount);
  }

  const scoreEl = card.querySelector<HTMLElement>(".rating-score");
  if (scoreEl) {
    scoreEl.textContent = `${rating.rating}/5`;
  }

  const commentEl = card.querySelector<HTMLElement>(".rating-comment");
  if (commentEl) {
    commentEl.textContent = rating.comment;
  }

  const dateTransaction = rating.product?.rating?.dateTransaction;
  const dateContainer = card.querySelector<HTMLElement>(
    ".rating-date-container"
  );
  const dateEl = card.querySelector<HTMLElement>(".rating-date");
  if (dateContainer && dateEl) {
    dateContainer.classList.toggle("d-none", !dateTransaction);
    if (dateTransaction) {
      dateEl.textContent = dateFormatter.format(new Date(dateTransaction));
    }
  }

  return card;
}

function showRatings(ratings: Rating[]): void {
  ratingsContainer.replaceChildren();
  noRatings.classList.toggle("d-none", ratings.length > 0);
  ratingsContainer.classList.toggle("d-none", ratings.length === 0);
  ratings.forEach(rating => ratingsContainer.append(createRatingCard(rating)));
}

async function loadRatings(): Promise<void> {
  try {
    const ratings = await ratingsService.getMine();
    showRatings(ratings);
  } catch (error) {
    console.error(error);
    alert("Could not load ratings.");
  }
}

logoutLink.addEventListener("click", event => {
  event.preventDefault();
  authService.logout();
  location.assign("login.html");
});

authService
  .checkToken()
  .then(() => loadRatings())
  .catch(error => {
    console.error(error);
    location.assign("login.html");
  });
