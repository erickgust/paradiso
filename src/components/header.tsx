import { Link } from "@tanstack/react-router";

export function Header() {
  return (
    <header className="border-b border-rule">
      <nav className="mx-auto flex h-14 max-w-360 items-center px-5 md:h-18 md:justify-center md:px-16">
        <Link
          to="/"
          className="text-2xl leading-none font-medium tracking-tight text-ink no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          marquee
        </Link>
      </nav>
    </header>
  );
}
