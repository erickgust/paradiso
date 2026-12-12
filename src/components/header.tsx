import { Link } from "@tanstack/react-router";
import ParadisoLockup from "@/assets/icons/paradiso-lockup.svg?react";
import { MovieSearch } from "@/components/movie-search";

export function Header() {
  return (
    <header className="text-ink over-hero:pointer-events-none over-hero:absolute over-hero:inset-x-0 over-hero:top-0 over-hero:z-10 over-hero:text-cream">
      <nav className="mx-auto flex h-14 max-w-360 items-center justify-between pr-2 pl-5 md:grid md:h-18 md:grid-cols-[1fr_auto_1fr] md:px-16">
        <Link
          to="/"
          aria-label="Paradiso"
          className="pointer-events-auto text-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current md:col-start-2"
        >
          <ParadisoLockup aria-hidden className="block h-6 w-auto" />
        </Link>
        <div className="relative flex justify-end md:col-start-3 md:items-center md:self-stretch">
          <MovieSearch />
        </div>
      </nav>
    </header>
  );
}
