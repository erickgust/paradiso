# Missing features from the marquee design

The marquee design (the "Marquee — brutalist card directions" canvas) has a few parts the app does not build yet. This page lists them: why each was left out of the first pass, how hard it is, and what needs a decision before anyone starts.

Everything else in the design is built: the featured carousel, the genre filter and sort, "Mostrar mais filmes", and on the movie page the Share button, the facts, cast, crew, "País · Idioma", the video rail and the reviews.

Three parts of the design were dropped on purpose and are not listed below: the back arrow on the phone movie page, the video length badge, and the subgrid that aligns phone cards across a row, since the current cards already line up.

## At a glance

| Feature                              | Why it isn't built    | Effort | Blocked on    |
| ------------------------------------ | --------------------- | ------ | ------------- |
| Header nav links (TV, Lists, Log in) | The pages don't exist | Large  | Product scope |

## Header nav links: TV, Lists, Log in

**In the design:** the desktop header has "Films", "TV" and "Lists" on the left and "Search" and "Log in" on the right. On phones there is a search icon and a menu button.

**Why it isn't built:** Search is built, as an overlay opened from the header (ui-sdk `Dialog` + `Command`). The other links have no pages to point to, because the app browses movies only.

**Difficulty:** large, and different for each link:

- **TV:** large. It is a second catalogue with its own details page, because TV shows have seasons, episodes and different credits.
- **Lists and Log in:** large. They need TMDB user sign-in (session tokens), which brings user data and privacy questions into an app that has neither today.

**To decide first:**

- Does the app stay movies-only? If so, the design's nav should shrink to what exists, the logo and Search, as today.
- Is sign-in in scope at all?
