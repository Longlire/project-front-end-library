export const BOOK_IMAGE_FALLBACK = "/book-placeholder.svg";

export function getBookImageUrl(path) {
  if (!path) return BOOK_IMAGE_FALLBACK;
  if (/^https?:\/\//i.test(path)) return path;
  if (path === BOOK_IMAGE_FALLBACK) return path;
  if (path.startsWith("/covers/")) return path;
  if (path.startsWith("./covers/")) return `/${path.slice(2)}`;
  if (path.startsWith("covers/")) return `/${path}`;

  return `http://localhost/project/${path.replace(/^\/+/, "")}`;
}

export function handleBookImageError(event) {
  if (event.currentTarget.dataset.fallback) return;
  event.currentTarget.dataset.fallback = "true";
  event.currentTarget.src = BOOK_IMAGE_FALLBACK;
}
