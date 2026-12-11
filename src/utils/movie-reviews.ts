import "@tanstack/react-start/server-only";
import { z } from "zod";
import { formatDate } from "@/utils/format-date";
import { get } from "@/utils/http";

const reviewsSchema = z.object({
  results: z.array(
    z.object({
      id: z.string(),
      author: z.string(),
      author_details: z.object({
        name: z.string(),
        username: z.string(),
        avatar_path: z.string().nullable(),
        rating: z.number().nullable(),
      }),
      content: z.string(),
      created_at: z.string(),
      url: z.string(),
    }),
  ),
  total_results: z.number(),
});

export type ReviewsReq = z.infer<typeof reviewsSchema>;

export type Review = {
  id: string;
  name: string;
  username: string;
  initials: string;
  avatarPath: string | null;
  rating: number | null;
  text: string;
  date: string;
  url: string;
};

const shownReviews = 3;

const segmenter = new Intl.Segmenter("pt-BR", { granularity: "grapheme" });

export function fetchReviewsOrNone(movieId: string) {
  return get(reviewsSchema, `movie/${movieId}/reviews`, { language: "en-US", page: "1" }).catch(
    () => null,
  );
}

const htmlTag =
  /<\/?(?:a|b|i|u|s|em|strong|p|br|hr|h[1-6]|div|span|article|section|blockquote|ul|ol|li)(?=[\s/>])[^>]*>/gi;

export function reviewText(content: string) {
  return content
    .replaceAll(/\r\n?/g, "\n")
    .replaceAll(htmlTag, "")
    .replaceAll(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replaceAll(/\*\*(.+?)\*\*/g, "$1")
    .replaceAll(/\*(\S[^*]*?)\*/g, "$1")
    .replaceAll(/\n{3,}/g, "\n\n")
    .trim();
}

export function reviewInitials(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word !== "");
  const picked = words.filter((_, index) => index === 0 || index === words.length - 1);
  const firsts = picked.map((word) => [...segmenter.segment(word)].at(0)?.segment ?? "");

  return firsts.length > 0 && firsts.every((first) => /^\p{L}/u.test(first)) ? firsts.join("") : "";
}

function tmdbAvatarPath(path: string | null) {
  return path !== null && path.startsWith("/") && !path.startsWith("/http") ? path : null;
}

export function toReviews(response: ReviewsReq | null) {
  if (response === null) {
    return { reviews: null, reviewCount: 0 };
  }

  const newestFirst = response.results.toSorted((a, b) => b.created_at.localeCompare(a.created_at));

  return {
    reviews: newestFirst.slice(0, shownReviews).map((item): Review => {
      const { name, username, avatar_path, rating } = item.author_details;
      const shownName = name.trim() || username || item.author;

      return {
        id: item.id,
        name: shownName,
        username,
        initials: reviewInitials(shownName),
        avatarPath: tmdbAvatarPath(avatar_path),
        rating,
        text: reviewText(item.content),
        date: formatDate(item.created_at),
        url: item.url,
      };
    }),
    reviewCount: response.total_results,
  };
}
