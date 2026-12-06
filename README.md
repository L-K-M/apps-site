# apps-site

> [!IMPORTANT]
> LLM disclosure: This codebase was written with substantial help from large language models: AI coding agents working from the [`AGENTS.md`](AGENTS.md) brief in this repo.

**Version:** v<!-- version -->0.1.0<!-- /version --> · [Releases](https://github.com/L-K-M/apps-site/releases)

Generate an app directory from JSON files. The output is HTML, CSS, small search and
carnival scripts, and images. Upload it to any static web server.

![App directory preview](docs/directory.png)

The wordmark uses Pirata One, app names and headlines use C64 Keyboard, and text
uses Instrument Sans. Fonts are self-hosted; C64 Keyboard renders lowercase as capitals.
[Sources and licenses](public/fonts/README.md).

Platforms use monochrome SVG icons with hover titles and screen-reader labels.
[Icon sources and license](public/icons/README.md).

A pixel-art haunted carnival runs along the foot of the directory. Click a monster,
or use the Scare a monster button, and it flees, dropping a ticket to a random app.
Click or tap the haunted house to knock it into rubble, the carousel to give it
a burst of speed, or the lamppost to switch its light on and off.
A gargoyle roams the page. It watches your mouse pointer, circles it when it moves
nearby and wakes from its roost when it creeps close; click it or press Escape to
shoo it. The scene stands still when reduced motion is requested, and a button
pauses it. The carnival also hides a game; every third ticket drops a hint.

## Run

Requires Node 22.14+ and npm. Git is optional; it supplies source links from repo origins.

```sh
cd ~/workspace/apps-site
npm ci
npm run build
npm run preview
```

Open <http://127.0.0.1:4173>. The generated site is in `dist/`.

The starter catalogue contains 95 apps, covering the public L-K-M app repositories
and standalone entries. [Repository audit](docs/catalogue-inventory.md).
The directory hides experimental apps on first load, including with JavaScript
disabled. Select **All stages** or **Experimental** in the Maturity filter to
see them. When a platform is selected, the directory uses its specific rating
where one is available.
Maturity includes author-stated ratings and documented best-effort estimates. Edit
`catalogue/*.json` to assess them or change the selection. Screenshot snapshots are
credited in [`catalogue/assets/README.md`](catalogue/assets/README.md).

## Add an app

Put **`app-directory.json` in the app repo's root**:

```json
{
  "$schema": "https://raw.githubusercontent.com/L-K-M/apps-site/main/schema/app-directory.schema.json",
  "schemaVersion": 1,
  "apps": [
    {
      "id": "my-app",
      "status": "visible",
      "name": "My App",
      "summary": "A clipboard manager with searchable history.",
      "category": "Utilities",
      "maturity": "usable",
      "platforms": ["macos", "linux"],
      "screenshots": [
        { "src": "docs/screenshot.png", "alt": "Clipboard history with a search field" }
      ],
      "links": { "download": "https://github.com/you/my-app/releases/latest" }
    }
  ]
}
```

Then run `npm run build`. The default configuration discovers manifests in sibling
repos. Repos are read locally; the generator does not fetch, clone, pull, or execute them.
Update the source repos before rebuilding when needed.

[`examples/single-app.json`](examples/single-app.json) includes all common fields.
Replace its placeholders and screenshot path before using it.

### Monorepos

Use several entries in the same `apps` array, each with a globally unique `id`.
Set `path` to that app's directory, such as `apps/reader`. Platform inference and local
image paths are relative to this directory. Omit `path` for the repo root.

A manifest-level `repository` URL supplies the shared source link. Without one, a local
Git origin is used when available. Individual `links.source` values override it.
See [`examples/monorepo.json`](examples/monorepo.json).

Hauntware's Séance, Poltergeist and Planchette share `catalogue/hauntware.json`.
Their source, documentation and download links use the merged monorepo; downloads
point at its suite releases, which supersede the standalone repositories.
[`examples/hauntware.json`](examples/hauntware.json) has the merged app paths and
can be adopted as the monorepo's root `app-directory.json`; those entries then
replace their central counterparts by id.

### Web-only apps

Put a manifest in `catalogue/`. Supply `platforms: ["web"]` and `links.website`.
A repo and download link are optional. See [`examples/web-app.json`](examples/web-app.json).
Central catalogues can also describe apps whose repos are elsewhere.

### Metadata

Set `"status": "hidden"` on an app to stop publishing it. Set it back to
`"visible"` to show it; omitted status defaults to visible. Rebuild with
`npm run build`, or `docker compose run --rm generator` in Compose, to apply
the change. Hidden apps have no generated listing, detail page, search entry,
count, sitemap entry, exported JSON or app-specific media. A rebuild removes
previously published pages and media.

`status` controls publication; `maturity` remains the experimental/usable/polished
label beside the app's name. In a monorepo, each app has its own status. Repo-local
entries take precedence over central entries, including their visibility.

| Field | Meaning |
|---|---|
| `id` | Stable lowercase URL slug, e.g. `wordwarp` |
| `status` | `visible` or `hidden`; defaults to `visible` |
| `name`, `summary`, `category` | Required display text; summary is limited to 240 characters |
| `description` | Optional plain text; blank lines separate paragraphs |
| `origin` | Optional credit shown on cards and detail pages. Supply `type` (`fork`, `rebuild`, `mirror`, or `frontend`), the original project's `name`, and an optional `url`. |
| `maturity` | `experimental`, `usable`, or `polished`; omitted means “Not assessed” |
| `maturityNote` | Explanation of the supplied maturity assessment |
| `platformMaturity` | Optional ratings keyed by declared platform. Other platforms use `maturity`. |
| `platforms` | `macos`, `windows`, `linux`, `android`, `ios`, `web`, `firefox`, `chrome`, `pebble`, `rg-nano` |
| `path` | App directory relative to the manifest; default `.` |
| `tags`, `features` | Search keywords and a list of features |
| `icon` | Image object with `src` and `alt` |
| `screenshots` | Image objects with `src`, `alt`, and optional `caption` |
| `links` | Optional `website`, `download`, `source`, and `docs` URLs |

Local PNG, JPEG, WebP, GIF, AVIF and SVG images are copied into the output with
content-hashed filenames. Raster screenshots get small WebP directory previews; detail
pages keep the original images. Local paths must stay inside the app directory, including
through symlinks. HTTP(S) image URLs remain external references; use local files for a
self-contained site. Links are supplied by the author, not fabricated from repo names.

Maturity is an editable assessment:

- **Experimental (red):** early version; expect rough edges and changing behaviour.
- **Usable (amber):** works for its intended purpose; some rough edges remain.
- **Polished (green):** refined for regular use, with attention to details.

Traffic-light dots accompany the labels. Unassessed apps use a hollow grey dot.

The starter catalogue estimates missing ratings from documented core workflows,
known limitations, install/build paths and maintenance history. Estimated ratings
are marked `Estimated:` in `maturityNote`; they are not hands-on certification.
Existing author-stated assessments are retained. A version number or a release
alone does not establish maturity. Adjust the JSON ratings as you use the apps.

Omit `platforms` to infer them from explicit npm `os` declarations, Swift/Xcode settings,
Android application manifests, specific Tauri bundle targets, or Flutter platform entry
files. Inference is conservative and identified on the detail page. Generic Tauri `all`,
Dockerfiles, bare directory names and embedded web frontends do not establish support.
An explicit list always wins; `[]` deliberately means no platforms specified. Central
catalogue entries do not run repo inference; supply their platform lists explicitly.

## Sources and configuration

Edit [`site.json`](site.json):

- `repositoryRoots`: repo directories or workspace directories containing repos.
  Discovery checks each root and its immediate child directories for `app-directory.json`.
- `catalogues`: manifest files or directories; directories collect `.json` files recursively.
  Keep schemas and unrelated JSON outside these directories.
- `output`: destination, default `dist`.
- `title`, `description`, `author`, `authorUrl`: site identity and metadata.
- `url`: optional public URL, including a deployment subpath. Enables canonical URLs and
  `sitemap.xml`, e.g. `https://example.org/apps/`.
- `carnivalPrize`: optional prize for the carnival's hidden high striker game, as
  `{ "name": "Manors & Menaces", "endpoint": "https://play.example.org/api/giveaway" }`.
  Winners claim an invite from a Manors & Menaces server's giveaway endpoint; the page
  calls it only then. Set the server up as its
  [invites guide](https://github.com/L-K-M/ManorsAndMenaces/blob/main/docs/invites.md)
  describes, with `GIVEAWAY_ORIGIN` set to this site's origin. Without it, the game
  still plays, for glory alone.

  The server can also ask for a puzzle first: five monsters scared in the right order.
  Each monster has a number, and the claim carries a key made from the numbers of the
  last five scared, in order. Choose the order and print its key with
  `node bin/apps-site.mjs carnival-key ghost cat vampire mummy zombie`, then set the
  printed `GIVEAWAY_KEY` on the server. Keep the order itself out of this repository and
  `site.json`: anyone can compute the key of any order, so the order is the secret. An
  optional `riddle` in `carnivalPrize` hints at it in the game; with a prize, a picker
  beside Scare a monster lets keyboard and phone players aim at one monster.

Paths are relative to the configuration file. All configured sources must exist.
Repo-local entries replace central entries with the same `id`. Duplicates within either
tier are errors. Remove a central seed after adoption if you do not want it to reappear
when its repo-local entry is removed.

```sh
npm run validate
npm run build -- --repos /other/workspace
npm run build -- --config my-site.json --output public
```

Schemas reject unknown properties and unsupported values with the filename and field.
Builds are deterministic. A rebuild removes obsolete generated pages and media. Invalid
metadata or missing images leave the last successful output intact. Existing nonempty
directories are replaced only if they contain this generator's ownership marker.
Concurrent builds use a heartbeat lease. After a killed build, retry after 30 seconds;
the expired lease is reclaimed, including in a persistent Compose volume.

The HTML catalogue and app pages work without JavaScript. Search and filters are
progressive enhancements, with shareable query URLs. All internal links are relative,
so the site can be hosted under a subdirectory. `apps.json` exports the normalized public
catalogue without local source paths.

## Deploy

### Static hosting

```sh
npm run build
rsync -av --delete dist/ you@host:/var/www/apps/
```

Serve that directory with ordinary index-file handling. To keep app addresses
slashless, configure the server to serve `apps/<id>.html` at `apps/<id>`.
The bundled servers do this automatically. Existing directory-index URLs work
on either setup. No Node process, database or external font service is required
on the host.

### Docker Compose

```sh
docker compose up -d --build
```

Open <http://localhost:8080>. A one-shot generator reads the catalogue and mounted repos,
then nginx serves the generated files from a shared volume. Refresh metadata and images:

```sh
docker compose run --rm generator
```

For code updates, `./update.sh` pulls main, refreshes base images, rebuilds and regenerates.
Compose options:

| Variable | Default | Meaning |
|---|---|---|
| `APPS_SITE_PORT` | `8080` | Published HTTP port |
| `REPOSITORIES_DIR` | `..` | Host repo/workspace directory, mounted read-only |
| `SITE_CONFIG` | `./docker/site.json` | Generator configuration, mounted read-only |

Container configuration uses `/repositories` for the mounted repos and `/app/catalogue`
for the central catalogue. Keep `output` at `/site/public`, which is nginx's document root.
Changes to central JSON need regeneration; changes to generator code need an image rebuild.

## Checks and releases

```sh
npm ci
npx playwright install --with-deps chromium
make check
```

This runs lint, unit/integration tests, generation, and desktop/mobile browser tests.
The browser fixture is hosted under a subpath and also exercises JavaScript-disabled
browsing. CI additionally starts the Compose stack and checks its HTTP response.

`scripts/build.sh` installs dependencies and runs generator checks. To release, install
[`lkm-release`](https://github.com/L-K-M/release-tool), then run
`scripts/release.sh X.Y.Z [--push]`. Tags run checks and publish a static-site archive.

## License

apps-site's own code is released under the [Unlicense](LICENSE). The generated site
bundles third-party fonts, icons and images, which keep their own terms: Pirata One and
Instrument Sans (SIL Open Font License 1.1), C64 Keyboard (its pinned upstream revision
states no license), Bootstrap Icons (MIT) and, when their apps are visible, a screenshot
and icon from Eric Li's Scratch, a screenshot from Radhi Fadlillah's Shiori Web Extension,
a screenshot from Lingxi Shang's RelayBar and a Pararena 2 screenshot showing John
Calhoun's game graphics, plus synthetic source-view captures of Alan and Claude
Replicant (all MIT). Their notices ship in the site:

- `assets/fonts/OFL-pirata-one.txt`
- `assets/fonts/OFL-instrument-sans.txt`
- `assets/fonts/c64-keyboard-NOTICE.txt`
- `assets/icons/LICENSE-bootstrap.txt`
- `assets/media-credits.txt`

Their sources are in `public/fonts/`, `public/icons/` and `catalogue/assets/`, with
provenance in each folder's README. Build-time npm dependencies, such as sharp, are not
included in the site.
