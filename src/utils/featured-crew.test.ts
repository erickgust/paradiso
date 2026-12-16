import { describe, expect, it } from "vitest";
import { selectDirectors, selectFeaturedCrew } from "./featured-crew";

describe("selectFeaturedCrew", () => {
  it("lists the featured jobs in order with their people", () => {
    const crew = [
      { id: 3, name: "James Haygood", job: "Editor" },
      { id: 2, name: "Art Linson", job: "Producer" },
      { id: 6, name: "Jeff Cronenweth", job: "Director of Photography" },
      { id: 4, name: "David Fincher", job: "Director" },
      { id: 5, name: "Jim Uhls", job: "Screenplay" },
      { id: 7, name: "Dust Brothers", job: "Original Music Composer" },
    ];

    expect(selectFeaturedCrew(crew)).toEqual([
      { job: "Direção", names: ["David Fincher"] },
      { job: "Roteiro", names: ["Jim Uhls"] },
      { job: "Fotografia", names: ["Jeff Cronenweth"] },
      { job: "Música", names: ["Dust Brothers"] },
      { job: "Montagem", names: ["James Haygood"] },
    ]);
  });

  it("merges screenplay and writer credits, once per person, in TMDB order", () => {
    const crew = [
      { id: 9, name: "Inês Carvalho", job: "Writer" },
      { id: 8, name: "Paulo Mendes", job: "Screenplay" },
      { id: 9, name: "Inês Carvalho", job: "Screenplay" },
    ];

    expect(selectFeaturedCrew(crew)).toEqual([
      { job: "Roteiro", names: ["Inês Carvalho", "Paulo Mendes"] },
    ]);
  });

  it("lets one person hold several jobs", () => {
    const crew = [
      { id: 9, name: "Christopher Nolan", job: "Screenplay" },
      { id: 9, name: "Christopher Nolan", job: "Director" },
    ];

    expect(selectFeaturedCrew(crew).map(({ job }) => job)).toEqual(["Direção", "Roteiro"]);
  });

  it("returns nothing when no featured job exists", () => {
    expect(selectFeaturedCrew([{ id: 1, name: "X", job: "Producer" }])).toEqual([]);
    expect(selectFeaturedCrew([])).toEqual([]);
  });
});

describe("selectDirectors", () => {
  it("names TMDB's directors once each, in order", () => {
    const crew = [
      { id: 100, name: "Produtor", job: "Producer" },
      { id: 4, name: "David Fincher", job: "Director" },
      { id: 5, name: "Jim Uhls", job: "Screenplay" },
      { id: 4, name: "David Fincher", job: "Director" },
      { id: 7, name: "Co Diretor", job: "Director" },
    ];

    expect(selectDirectors(crew)).toEqual(["David Fincher", "Co Diretor"]);
  });
});
