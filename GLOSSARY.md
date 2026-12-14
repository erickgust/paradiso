# Glossary

**Cache policy**: a resource's freshness window and its rule for whether a response may be cached. The browser's staleness, the CDN header of the server function and the CDN header of every page that loads the resource all come from it. A page's header takes the shortest window among its resources and is dropped if any of them is uncacheable.

**Genre catalog**: TMDB's list of movie genres in pt-BR, each with an id and a name. It is the only source of genre names for movies that arrive with genre ids alone.

**Card genre**: the single genre label shown with a movie in a list (a movie card, a featured slide, a search suggestion): the name of its first genre. It is empty when the movie has no genres or the Genre catalog could not be loaded. A movie's own page lists all its genres instead.
