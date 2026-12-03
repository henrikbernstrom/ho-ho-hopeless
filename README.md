# Ho Ho Hopeless

A deliberately useless static web app. A forgotten corner of Santa's workshop holds packages nobody wished for. Read the rhyme, guess the contents in your head, then X-ray the package to see how pointless it is.

The full specification is in [SPEC.md](SPEC.md).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm test` | Unit and component tests (Vitest) |
| `npm run typecheck` | TypeScript project check |
| `npm run validate` | Checks `packages.json` against the content rules (SPEC §7) |
| `npm run build` | Validates the catalog, builds `dist/`, then checks that `dist/` is self-contained |
| `npm run preview` | Serves the built `dist/` locally |

## Adding a package

1. Add an entry to `src/features/catalog/data/packages.json`, continuing the `unc-NNN` / `LOT #NNN` numbering.
2. Write the rhyme to SPEC §6.2: four lines of iambic tetrameter with true rhymes. It must not name or describe the item outright, and every line has to make sense after the reveal.
3. Write a one-line `rattle`: what shaking the wrapped package sounds like. It is shown before the reveal too, so it follows the same rules and must not add a second clue.
4. Run `npm run validate`. It rejects rhymes that use words from the title, shapes without artwork, and malformed fields. It warns about lines that are probably too long or too short.

## Deploying

The site is published to GitHub Pages by `.github/workflows/deploy-pages.yml` on every push to `main`. The workflow installs dependencies, runs the tests, builds `dist/` (which validates the catalog and checks the output is self-contained), and deploys it. You can also run it by hand from the Actions tab.

`dist/` uses relative paths only and loads nothing from other hosts. It works under the `/<repo>/` subpath GitHub Pages uses, from any other static host, and offline.

### Link previews

`index.html` carries Open Graph and Twitter tags, so shared links show a large preview card. Their URLs must be absolute. They come from `VITE_SITE_URL`: `.env.production` has the default, and the Pages workflow passes the URL GitHub Pages reports. The image is `public/og-image.jpg` (1200×630). Its source is `scripts/og/og-image.html`, and `scripts/render-og-image.sh` re-renders it (needs macOS and Google Chrome). The post-build check fails if a preview URL isn't absolute or the image is missing.

Chat apps cache previews. After a change, a link that was shared before may keep its old card for a while.

### Alternative: S3

`scripts/deploy-s3.sh` uploads `dist/` to an S3 bucket set up for static website hosting (requires the AWS CLI):

```sh
npm run build
scripts/deploy-s3.sh my-bucket            # bucket root
scripts/deploy-s3.sh my-bucket hopeless   # or under a key prefix
```

Hashed assets are cached for a year. `index.html` is revalidated on every visit.
