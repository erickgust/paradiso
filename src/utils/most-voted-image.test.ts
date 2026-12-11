import { describe, expect, it } from "vitest";
import type { TmdbImage } from "./most-voted-image";
import { mostVotedImage } from "./most-voted-image";

function image(overrides: Partial<TmdbImage> = {}): TmdbImage {
  return { file_path: "/a.jpg", iso_639_1: null, vote_average: 5, vote_count: 5, ...overrides };
}

describe("mostVotedImage", () => {
  it("picks the image with the most votes", () => {
    expect(
      mostVotedImage([
        image({ file_path: "/few.jpg", vote_count: 2, vote_average: 9 }),
        image({ file_path: "/many.jpg", vote_count: 10, vote_average: 5 }),
      ]),
    ).toBe("/many.jpg");
  });

  it("breaks vote count ties with the vote average", () => {
    expect(
      mostVotedImage([
        image({ file_path: "/low.jpg", vote_count: 4, vote_average: 5.1 }),
        image({ file_path: "/high.jpg", vote_count: 4, vote_average: 5.3 }),
      ]),
    ).toBe("/high.jpg");
  });

  it("prefers portuguese, then no language, then english", () => {
    const en = image({ file_path: "/en.jpg", iso_639_1: "en", vote_count: 30 });
    const none = image({ file_path: "/none.jpg", iso_639_1: null, vote_count: 20 });
    const pt = image({ file_path: "/pt.jpg", iso_639_1: "pt", vote_count: 3 });

    expect(mostVotedImage([en, none, pt])).toBe("/pt.jpg");
    expect(mostVotedImage([en, none])).toBe("/none.jpg");
    expect(mostVotedImage([en])).toBe("/en.jpg");
  });

  it("ignores other languages", () => {
    expect(mostVotedImage([image({ iso_639_1: "fr", vote_count: 50 })])).toBeNull();
  });

  it("returns null when there are no images", () => {
    expect(mostVotedImage([])).toBeNull();
  });
});
