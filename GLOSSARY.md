# Glossary

**Cache policy**: a resource's freshness window and its rule for whether a response may be cached. The browser's staleness, the CDN header of the server function and the CDN header of every page that loads the resource all come from it. A page's header takes the shortest window among its resources and is dropped if any of them is uncacheable.
