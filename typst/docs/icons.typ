// Renders docs/icons.png: the icon table from scienceicons.typ on its own.
// The rows between the markers are written by scripts/typst.js.
#import "../index.typ": *

#set page(width: 540pt, height: auto, margin: 12pt)
#set text(size: 11pt)

#table(
  columns: (1fr, 70pt, 1fr, 70pt),
  stroke: none,
  column-gutter: 3em,
// Start Icons
[`arxiv-icon`()], arxiv-icon(),
[`binder-icon`()], binder-icon(),
[`bluesky-icon`()], bluesky-icon(),
[`cc-by-icon`()], cc-by-icon(),
[`cc-nc-icon`()], cc-nc-icon(),
[`cc-nd-icon`()], cc-nd-icon(),
[`cc-sa-icon`()], cc-sa-icon(),
[`cc-zero-icon`()], cc-zero-icon(),
[`cc-icon`()], cc-icon(),
[`curvenote-icon`()], curvenote-icon(),
[`discord-icon`()], discord-icon(),
[`discourse-icon`()], discourse-icon(),
[`email-icon`()], email-icon(),
[`github-icon`()], github-icon(),
[`jupyter-book-icon`()], jupyter-book-icon(),
[`jupyter-text-icon`()], jupyter-text-icon(),
[`jupyter-icon`()], jupyter-icon(),
[`linkedin-icon`()], linkedin-icon(),
[`mastodon-icon`()], mastodon-icon(),
[`myst-icon`()], myst-icon(),
[`open-access-icon`()], open-access-icon(),
[`orcid-icon`()], orcid-icon(),
[`oshw-icon`()], oshw-icon(),
[`osi-icon`()], osi-icon(),
[`ror-icon`()], ror-icon(),
[`semble-icon`()], semble-icon(),
[`slack-icon`()], slack-icon(),
[`twitter-icon`()], twitter-icon(),
[`website-icon`()], website-icon(),
[`x-icon`()], x-icon(),
[`youtube-icon`()], youtube-icon(),
// End Icons
)
