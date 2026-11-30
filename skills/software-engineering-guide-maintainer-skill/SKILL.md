---
name: software-engineering-guide-maintainer-skill
description: Maintain the Software Engineering Guide repository, a spec-driven Markdown book (147 chapters in 12 parts, 58 locale directories) with its SvelteKit website folder inside the same repo. Use when writing or editing chapters, changing spec/structure.md, regenerating navigation, llms.txt or sitemaps, running just test/spell/lint, updating the changelog, syncing the site content, or publishing the site. Trigger on "just test", "just nav", "chapter template", "style rules", "em-dash", or any reference to AGENTS.md or spec/. For readers consulting the guide, see software-engineering-guide-skill.
---

# software-engineering-guide-maintainer-skill

The repo holds the book content plus its spec, and the website lives in the
subfolder `software-engineering-guide.github.io/` (published to its own repo by
subtree push). `AGENTS.md` is the canonical operating manual and `spec/` the
source of truth: where any file disagrees with the spec, fix the file or change
the spec deliberately and update the chapters in the same commit. This skill is a map.

## Layout

| Path | Role |
|---|---|
| `AGENTS.md`, `AGENTS/{layout,style,locales,workflow}.md` | Rules and topic guides (each kept well under 40 KB). |
| `spec/` | `index.md`, `structure.md` (chapter manifest), `conventions.md` (style), `roadmap.md`, `oxford-spelling.md`, `maturity-models-and-maturity-levels.md`, plus search, contents, licenses, `locales-for-global-sharing-with-svelte/` (with `locales.tsv`). |
| `docs/contributing/` | `authoring.md`, `navigation.md`, `testing.md`, `chapter-template.md`, `style-rules.md`, `part-index.md`. |
| `docs/{front-matter,examples,project}/` | Opening essay, intro, generated table of contents; examples; `project/changelog.md`. |
| `locales/<code>/<topics_slug>/PP-CC-slug/{index.md, README.md -> index.md, .locale-peer-id}` | Content: `locales/en-us/topics/` is English; other locales translate the topics segment (read `topics_slug` from `locales.tsv`, never hardcode `topics`) and each slug. |
| `tests/validate.py` | The enforcement suite (stdlib Python only). |
| `tools/` | `gen_nav.py`, `gen_llms.py`, `gen_sitemap.py`, `stats.py`. |
| `styles/`, `.vale.ini`, `.pre-commit-config.yaml`, `.claude/` | Vale rules, hooks, and the SessionStart hook (`.claude/hooks/session-start.sh`). |
| `software-engineering-guide.github.io/` | SvelteKit + adapter-static site; has its own `AGENTS.md`. |
| `bin/publish`, `.github/workflows/{test,links,publish-site}.yml` | Site publish; PR checks; weekly link check; subtree push on site changes. |
| `plan.md`, `tasks.md` | Planning notes. |

Generated, never hand-edit: `README.md`, `docs/index.md`, `docs/front-matter/table-of-contents.md`,
`locales/en-us/topics/12-07-index/index.md` (via `just nav`); `llms.txt`, `llms.json`
(`just llms`); `sitemap.xml`, `sitemaps/` (`just sitemap`, gitignored build output).

## Golden rules (enforced in `tests/validate.py` where marked in `style-rules.md`)

1. No em-dashes (U+2014); en-dashes only between digits (`4.1-4.6`).
2. No stock phrasing: "not only ... but also", "but also", "load-bearing", "It's important to note".
3. Chapters follow the fixed section order in `docs/contributing/chapter-template.md`; at least 2,000 words per content chapter.
4. Define terms on first use; link key concepts to Wikipedia on first mention; real references only, never fabricated.
5. Change `spec/structure.md` and the chapters together; every chapter's H1 must match it character for character.

## Commands

```sh
just test      # python3 tests/validate.py: expects exactly 147 chapters, numbering, H1s, sections, links, em-dashes
just nav       # regenerate README TOC, docs/index.md, contents page, subject index
just llms      # llms.txt, llms.json
just sitemap   # sitemap.xml + sitemaps/<code>.xml
just check     # nav, llms, sitemap, then test
just spell     # codespell (uv run)
just lint      # vale docs spec *.md (needs vale on PATH; warnings inform, errors fail)
just emdash    # list leftover em-dashes
just stats     # word counts, thin chapters, Wikipedia links
```

Workflow: read the matching guide in `docs/contributing/`; make the smallest change;
if chapters were added, renamed, or removed, update `spec/structure.md`, the chapter-count
constant in `tests/validate.py`, and run `just nav llms sitemap`; run `just test`, then
`just spell` and `just lint` (CI runs all three); add a one-line entry under Unreleased in
`docs/project/changelog.md`. Dependencies: `uv lock --upgrade`, then `just test` and `just spell`.
Setup for hooks: `uv sync && uv run pre-commit install`.

## Website folder

```sh
cd software-engineering-guide.github.io
pnpm install
pnpm run content    # sync-content.mjs + generate-manifest.mjs; copies locales/ and docs/ into src/content/ (generated, committed)
pnpm run check      # svelte-check, before committing src/ changes
pnpm run build      # themes, manifest, vite build, search index, sitemaps
```

`src/content/` and `src/lib/manifest.json` are generated; never hand-edit. Re-run
`pnpm run content` after any content change. Never change the book from the site folder.

## Git and publishing

- `origin` pushes to three remotes (Codeberg, GitHub, GitLab); a push can succeed on some and fail on others, so confirm each with `git ls-remote`.
- `.github/workflows/publish-site.yml` subtree-pushes the site folder on main when it changes (needs the `SITE_DEPLOY_KEY` secret); it fails rather than force-pushes on a non-fast-forward. `bin/publish` is the manual equivalent.
- Pre-commit runs the em-dash check, codespell, and the validation suite.
- The checkout may be on a non-main branch from another session; check `git branch` first.

## Pitfalls

- The previous maintainer skill described a separate website repo and "100 chapters"; the site is now a subfolder here and there are 147 chapters.
- `skills/software-engineering-guide-skill/reference/table-of-contents.md` is a hand-kept copy; refresh it after structure changes.
