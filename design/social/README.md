# Social cards

Each HTML file exports to a 1200 × 630 PNG with the same base name in `public/images/social/`. The cards reuse the Nora mark, Public Sans and the site palette.

| Source | Page |
| --- | --- |
| `use-cases.html` | Use cases |
| `atlas-replay.html` | Reproduce, including the Atlas replay link |
| `ai-data-readiness.html` | AI and data readiness |

The Atlas and readiness sources share `preview.css`. Check both exports after changing it. The Atlas image applies to the whole Reproduce page because fragment links share page metadata.

From the repository root, after installing the existing dependencies:

```sh
python3 -m http.server 8894 --bind 127.0.0.1
```

Open the chosen source, such as `http://127.0.0.1:8894/design/social/use-cases.html`, set a 1200 × 630 viewport, wait for the bundled fonts to load, and export that exact viewport as PNG. Check the headline, logo, footer and image dimensions before replacing the maintained export. Do not include browser controls or rescale an existing screenshot.

Each page opts into its image through `SiteLayout`'s `socialImage` and `socialImageAlt` properties. Absolute social-image URLs use the configured site origin and base path. A hosted review image can be inspected directly on its preview host; the production metadata URL becomes available when the image is released. LinkedIn can retain a previously cached thumbnail, so verify the actual media preview after an approved release.
