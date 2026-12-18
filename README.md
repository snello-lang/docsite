# docsite

The Snello documentation site, published at [snello-lang.org](https://snello-lang.org).

The site is built with [Astro Starlight](https://starlight.astro.build) and deployed to GitHub Pages. The book and the specification are each laid out as a book: its chapters at the left, the open chapter's sections beneath it, the book's title in the bar, and arrows to the pages before and after (`src/books.ts`, `src/route-middleware.ts`, `src/components/`).

## Where each page's text lives

The book and the home, install and community pages are written here. The specification, the security policy and the code of conduct are written in [snello](https://github.com/snello-lang/snello); they are copied into this repository at build time and are never edited here. The design notes and the guides to contributing stay in snello, and the site links to them there.

Every page is held to [STANDARD.md](STANDARD.md).

| Section | Source |
|---|---|
| The book | `src/content/docs/book/` here, a folder per chapter with a page per section. It began as snello's `_docs/book`, at commit `3e90c45`. |
| The specification | `_docs/spec/` in snello |
| Community | `SECURITY.md` and `CODE_OF_CONDUCT.md` in snello; the section's index is `src/content/docs/community/index.md` here |
| Home and Install | `src/content/docs/index.mdx` and `src/content/docs/install.md` here |

Snello code is highlighted with the grammar of the [VS Code extension](https://github.com/snello-lang/vscode-extension), `syntaxes/snello.tmLanguage.json`. The favicon comes from `_docs/brand/` in snello.

To change a page that comes from snello, change it in snello. Every such page has an "Edit page" link to its source file there. The site picks up the change at its next build. Every other page, the book's included, is edited here.

## Building

Requires Node 24 (see `.nvmrc`), git, and what building Snello programs takes: Go, at the version snello's `go.mod` names, and clang 15 or later, with lld on Linux.

```sh
npm ci
npm run build     # copy the content, build and run the programs, then build the site into dist/
npm run preview   # serve dist/ at http://localhost:4321
npm run dev       # copy the content, build and run the programs, then serve the site and rebuild on every change
npm run examples  # build and run the programs of the pages again, after changing one
```

`scripts/sync.mjs` copies the content. By default it clones each repository's `main` branch into `.sources/`. To build from other sources, set:

| Variable | Effect |
|---|---|
| `SNELLO_REF` | the branch or tag of snello to clone instead of `main` |
| `VSCODE_REF` | the branch or tag of vscode-extension to clone instead of `main` |
| `SNELLO_DIR` | a local checkout of snello to read instead of cloning: whatever branch it is on |
| `VSCODE_DIR` | a local checkout of vscode-extension to read instead of cloning |

For example, to see an unmerged change to the specification:

```sh
SNELLO_DIR=../snello npm run dev
```

## Programs

`scripts/examples.mjs` builds and runs every Snello program of the pages, with a compiler it builds from the clone of snello, or the checkout `SNELLO_DIR` names, and records what each did in `src/generated/examples.json`; the code block plugin, `src/code/`, shows it: Run, Apply fix, hidden lines, notes and the Go version. [STANDARD.md](STANDARD.md) says how a block is written. What each block did is kept in `.cache/` under the block and a hash of the compiler's binary, so a build runs only the blocks that changed, and every block again when the compiler changes. `npm run dev` syncs and builds the programs before it starts the server, which reads them once: after changing a program, or to take in a change of snello's, stop it and start it again, rather than running `npm run examples` or `npm run sync` beside it.

| Variable | Effect |
|---|---|
| `SNELLO` | the path of a snello binary to build the programs with, instead of building one |

To check the programs of the pages you are editing, give their folders: `node scripts/examples.mjs src/content/docs/book/08-option-result`. Only those are built and run, and the record is left for the next full run.

The build fails when a link inside the site points to a page that does not exist, or when a program breaks the rule of its block.

## Deploying

- `.github/workflows/check.yml` builds the site on every pull request.
- `.github/workflows/deploy.yml` builds and publishes it on every push to `main`, every night at 03:00 UTC, and on demand.

The nightly build brings in what was merged in snello during the day.
