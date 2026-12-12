import { Link } from "@tanstack/react-router";
import { MovieSearch } from "@/components/movie-search";

export function Header() {
  return (
    <header className="border-b border-rule">
      <nav className="mx-auto flex h-14 max-w-360 items-center justify-between pr-2 pl-5 md:grid md:h-18 md:grid-cols-[1fr_auto_1fr] md:px-16">
        <Link
          to="/"
          className="text-2xl leading-none font-medium tracking-tight text-ink no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink md:col-start-2"
        >
          marquee
        </Link>
        <div className="relative flex justify-end md:col-start-3 md:items-center md:self-stretch">
          <MovieSearch />
        </div>
      </nav>
    </header>
  );
}
