# Catalogue inventory

Audited all 68 public repositories at [github.com/L-K-M](https://github.com/L-K-M)
on 2026-10-03 and added MonkeysPaw on 2026-10-20. A second audit on 2026-10-27
covered all 78 public repositories and added Chess & Cocoa, Claude Replicant,
Combray, Coreography, Foldover, Neutrodyne, RunningMan and Sweetbriar. RepoMen
became public and was added on 2026-10-28, bringing the inventory to 79 repositories.
HallPass was added on 2026-10-31, bringing the inventory to 80 repositories.
A full audit on 2026-11-16 covered all 87 public repositories and added Charms,
DeviceControlDoctor, Earnest, Glims, Murten Utilities and Toolchord. Rigi is
excluded as a reusable UI framework. A full audit on 2026-11-21 covered all 92
public repositories and added Pageworn and Scadretto; Keycap, Livery and Updraft
are excluded as shared libraries used by the L-K-M apps.
The 2026-12-05 audit covers 102 public repositories and adds eight implemented
apps and the planned Android camera Shutterweave. Graphire Tablet and Megacars
are functional forks with their upstream provenance credited. WerkhofUI is a
component library and is excluded. The Hauntware suite also gained
Klabautermann, bringing it to four apps.
The 2026-12-27 audit covers 105 public repositories. It adds Bellelangue,
Belleprose, Festplattenwerkstatt, Inlane, Plooperator, SatzTatze and Soorsi.
Tiltburst has moved to a private repository and is excluded. Project Coriolis
links only to its public game website. Of 99 apps, 93 come from the audited
repositories and six are standalone. The 87 visible apps include experimental
projects that appear when the maturity filter is set to All stages.

[`public-repositories.json`](public-repositories.json) records every repository's
app ids or exclusion reason. CI checks that all mapped metadata entries exist, no duplicates
are introduced, and apps without public source repositories omit source links.

Publication is separate from inventory coverage: set an app's `status` to
`hidden` to keep its metadata while excluding it from the generated site.
Browser fixtures exercise the complete audited reference catalogue, independent
of those publication choices.

## Selection

- Include desktop, mobile, browser, watch and command-line apps, self-hosted
  services, firmware and explicitly unfinished app projects.
- Include functional forks, upstream mirrors, and rebuilds. Use `origin` to
  name the original project on each derived app's card and detail page.
  Use `frontend` for apps that replace an upstream interface and keep its
  engine. General inspiration and service integrations belong in descriptions.
- Exclude component libraries, configuration bundles, CI integrations, the
  directory generator itself, and license-only placeholders.
- Include apps with public websites even without a public source repo.
  Bookfeed.io, Dwindle, Leaflit, Project Coriolis and QRat omit non-public GitHub source links.
- Retain author-stated maturity; otherwise provide a best-effort estimate marked
  `Estimated:` in `maturityNote`, using documented workflows and known limitations.
  A version number or published release alone does not establish maturity.

Descriptions, platforms and media come from public READMEs and build metadata.
Download links are supplied only for repositories with a verified public release.
Some READMEs advertise a download before one is published. LogBop, Pageworn,
Scadretto and Glims currently link to source and documentation. Earnest's
v0.1.0 release has no downloadable assets. Charms, DeviceControlDoctor, Foldover,
Murten Utilities, Spotlight Be Gone, Toolchord and Uninstall have public Mac
downloads. Pageworn requires Android 12 or iOS 18 or later. Scadretto now has a native
editor with a live model preview and a bundled mounting-plate example.

The directory hides experimental apps by default. Its Maturity filter can show
all stages or experimental apps specifically. Direct app links remain available.

The account audit also verified [Starling 3.1.3](https://github.com/L-K-M/FunKey-OS-Starling/releases/tag/Starling-3.1.3)
through the GitHub Releases API. The standalone Séance 0.9.2 and
Poltergeist 1.0.1 releases are superseded by
[Hauntware suite releases](https://github.com/L-K-M/Hauntware/releases).
Version 1.9.5 includes Planchette for Android, Poltergeist for iOS, and
Klabautermann preview builds. The iOS targets are unsigned IPAs. Browser targets
for Hoarder's Pipette are documented in its
[Chrome and Firefox installation guide](https://dansnow.github.io/hoarder-pipette/guides/installation/).

Maturity estimates are editable judgements, not hands-on certification. Source-only
software can be usable; published builds can remain experimental. Distribution
status is considered alongside implemented workflows and documented limitations.

## Hauntware

`catalogue/hauntware.json` is one manifest containing Séance, Poltergeist,
Planchette and Klabautermann under the shared Hauntware repository. Search for **Hauntware** to
find all four. Source, documentation and download links use the merged
repository, with downloads pointing at its suite releases.

[`examples/hauntware.json`](../examples/hauntware.json) is ready to copy to the
Hauntware repo root as `app-directory.json`. It uses the verified merged layout:

- `seance/app/seance_app`
- `poltergeist/app/poltergeist_app`
- `planchette/app/planchette_app`
- `klabautermann/app/klabautermann_app`

The repo-local manifest then overrides the central entries by their existing
ids, uses app-specific source URLs in the shared repo, and infers each app's platforms from its
own Flutter directory. Downloads point at the Hauntware suite releases.

## Updating this snapshot

The generator reads committed metadata; it does not call GitHub during a build.
For a later account audit, compare the public repository list with the inventory,
add or update entries, refresh media and update the audit date. Keep source paths
and screenshots repository-local when adopting a manifest in an app repo.
