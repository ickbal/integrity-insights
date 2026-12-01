# Integrity Insights

A static site for the Integrity Insights short film. The optional ballot scenario and the resources are separate destinations:

- `index.html`: an illustrated 3D opening that cuts to the original PSA stills, with pause, replay and direct chapter links.
- `film/index.html`: the original PSA link, synopsis, timeline, and member credits.
- `campaign/index.html`: the social campaign archive.
- `ethical-values.html` and `articles/`: the reading index and the three complete articles.

The site has no build step. Use the `integrity-insights` local preview configuration. The opening uses one short playback sequence and does not start automatically for reduced-motion users. The 3D scene has an illustrated fallback. The Three.js distribution and its license are in `assets/vendor/`. All fonts are local.

The deployable site is the HTML pages, `film/`, `campaign/`, `articles/`, and `assets/`. Store research, reference captures, and private design checkpoints under `_source/`, `_crops/`, or `previews/`; those are ignored by Git and not needed to deploy.

The film link opens the original video on YouTube. The source site did not provide verified Instagram or Facebook URLs. Original Wix policy templates remain labeled as such where linked.
