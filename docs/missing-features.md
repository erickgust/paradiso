# Missing features from the marquee design

The marquee design (the "Marquee — brutalist card directions" canvas) has a few parts the app does not build yet. This page lists them: why each was left out of the first pass, how hard it is, and what needs a decision before anyone starts.

Everything else in the design is built: the featured carousel, the genre filter and sort, "Mostrar mais filmes", and on the movie page the Share button, the facts, cast, crew, "País · Idioma", the video rail and the reviews.

Three parts of the design were dropped on purpose and are not listed below: the back arrow on the phone movie page, the video length badge, and the subgrid that aligns phone cards across a row, since the current cards already line up.

## At a glance

| Feature                                      | Why it isn't built    | Effort | Blocked on    |
| -------------------------------------------- | --------------------- | ------ | ------------- |
| Header nav links (TV, Lists, Search, Log in) | The pages don't exist | Large  | Product scope |

## Header nav links: TV, Lists, Search, Log in

**In the design:** the desktop header has "Films", "TV" and "Lists" on the left and "Search" and "Log in" on the right. On phones there is a search icon and a menu button.

**Why it isn't built:** none of these pages exist. The app browses movies only, so the links would point nowhere.

**Difficulty:** large, and different for each link:

- **Search:** medium. TMDB has `search/movie`, and the work is a route, a server function and a results grid that reuses `MovieCard`.
- **TV:** large. It is a second catalogue with its own details page, because TV shows have seasons, episodes and different credits.
- **Lists and Log in:** large. They need TMDB user sign-in (session tokens), which brings user data and privacy questions into an app that has neither today.

**To decide first:**

- Does the app stay movies-only? If so, the design's nav should shrink to what exists, perhaps the logo and Search.
- If search is wanted, should it be its own page or an overlay in the header?
- Is sign-in in scope at all?
