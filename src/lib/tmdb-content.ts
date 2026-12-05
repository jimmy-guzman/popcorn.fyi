import { sanitize } from "isomorphic-dompurify";
import { isTruthy } from "remeda";

export const tmdbContent = (string: string) => {
  const html = string
    .split("\n")
    .filter(isTruthy)
    .map((section) => `<p>${section}</p>`)
    .join("");

  return sanitize(html);
};
