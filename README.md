# Integrity Insights

A static site for the Integrity Insights short film. The optional ballot scenario and the resources are separate destinations:

- `index.html`: a fictional decision, with a 3D candy that moves when the offer appears and reacts to each choice. Responses are not saved or sent.
- `film/index.html`: the original PSA link, synopsis, timeline, and member credits.
- `campaign/index.html`: the social campaign archive.
- `ethical-values.html` and `articles/`: the reading index and the three complete articles.

The site has no build step. Use the `integrity-insights` local preview configuration. The 3D module loads over HTTP when the offer comes into view. An illustrated candy stands in when WebGL is unavailable or data saver is on, and reduced-motion mode keeps the offer still. The Three.js distribution and its license are in `assets/vendor/`. All fonts are local.

The deployable site is the HTML pages, `film/`, `campaign/`, `articles/`, and `assets/`. Store research, reference captures, and private design checkpoints under `_source/`, `_crops/`, or `previews/`; those are ignored by Git and not needed to deploy.

The film link opens the original video on YouTube. The source site did not provide verified Instagram or Facebook URLs. Original Wix policy templates remain labeled as such where linked.
