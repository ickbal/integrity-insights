# Integrity Insights

A static rebuild of the Integrity Insights Wix site. Open `index.html` to view the homepage, or use the `integrity-insights` launch configuration in Claude Desktop for a local server. The site needs no build step, backend or external fonts.

- `index.html` is the PSA, timeline, campaign and team page.
- `ethical-values.html` and `articles/` contain the index and articles.
- `assets/` contains styles, local font files and licenses, cropped image assets and the menu script.
- `_source/` and `_crops/` are working references, not publication files.

To publish the static version, use `index.html`, `ethical-values.html`, `articles/` and `assets/` as the contents of the public directory. This rebuild does not change the live Wix site.

The playable PSA is linked from the homepage and opens on YouTube. All 19 campaign images, 19 member bios and three full articles are included locally. The Join News link retains the original SPRM destination. The original Wix privacy and accessibility pages are linked as templates, not presented as policies for the rebuild.

Search the HTML for `data-placeholder` before publishing. It marks the Instagram and Facebook links, whose destinations were not available on the original site.
