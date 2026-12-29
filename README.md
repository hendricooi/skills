# skills

My global [Claude Code](https://docs.claude.com/en/docs/claude-code) skills. This repo *is* my `~/.claude/skills` folder, so every skill here loads in every project.

## Install

```bash
# Fresh machine (move any existing ~/.claude/skills aside first)
git clone https://github.com/hendricooi/skills.git ~/.claude/skills
```

Restart Claude Code and run `/skills` to confirm they're listed. Claude picks a skill when a request matches its description, or you can ask for one by name ("use the tdd skill").

## Update

```bash
cd ~/.claude/skills
git pull                                   # get changes from another machine
git add -A && git commit -m "Update skills" && git push   # publish local changes
```

## What's included

### My own

| Skill | What it does |
|---|---|
| `layout-check` | Finds clipped, overflowing or overlapping UI at common screen sizes with Playwright and saves a screenshot per viewport. Run from a project root: `node ~/.claude/skills/layout-check/check-overflow.mjs`. Needs Playwright in that project. |
| `playwright-env-setup` | Sets up a Playwright test environment for a web project and runs smoke, front/back-end integration and regression cases from Excel or Markdown. |
| `commit-messages` | Conventional Commits style commit messages. |

### Engineering workflow

| Skill | What it does |
|---|---|
| `ask-matt` | Router: asks which skill or flow fits your situation. |
| `setup-matt-pocock-skills` | One-time repo setup (issue tracker, triage labels, domain docs) for the skills below. |
| `grill-me`, `grilling` | Stress-test a plan, decision or idea with relentless questions. |
| `grill-with-docs` | Grilling that also records the domain model (GLOSSARY.md, ADRs). |
| `domain-modeling` | Build and sharpen a project's domain model, glossary and ADRs. |
| `codebase-design` | Shared vocabulary for designing deep modules and interfaces. |
| `improve-codebase-architecture` | Scan for deepening opportunities, show an HTML report, then grill one. |
| `research` | Investigate a question against primary sources and save findings as Markdown. |
| `prototype` | Throwaway prototype to answer a design question. |
| `to-spec` | Turn the conversation into a spec on the issue tracker. |
| `to-tickets` | Break a plan or spec into tracer-bullet tickets with blocking edges. |
| `wayfinder` | Plan work too big for one session as a map of decision tickets. |
| `implement`, `implement-spec` | Implement work from a spec or set of tickets. |
| `tdd` | Test-first development, red-green-refactor. |
| `diagnosing-bugs` | Diagnosis loop for hard bugs and performance regressions. |
| `code-review` | Review changes since a commit/branch against standards and intent. |
| `pr` | Write a PR body. |
| `triage` | Move issues and external PRs through triage and write agent-ready briefs. |
| `retro` | Retrospective on a coding session. |
| `handoff` | Compact the conversation into a handoff doc for another agent. |
| `teach` | Teach a concept within the workspace. |
| `to-questionnaire` | Turn an open decision into a questionnaire for someone else. |
| `wait-what` | Re-pitch the last message when it didn't land. |
| `wizard` | Generate an interactive bash wizard for steps only a human can do. |
| `writing-for-agents` | How to write skills, AGENTS.md and CLAUDE.md. |

### Anti-slop (UI, copy and code quality)

| Skill | What it does |
|---|---|
| `antislop` | Core rules for UI, user-facing copy and code comments. Load first. |
| `antislop-ui` | Color, layout, components, motion, page performance. |
| `antislop-layoutmobile` | Layouts that reflow from phone to desktop. |
| `antislop-human` | Accessibility: contrast, keyboard, focus, states. |
| `antislop-copywriting` | Headlines, tone, CTAs, avoiding AI-sounding prose. |
| `antislop-code` | Remove generic AI comments without touching the code. |
| `antislop-pixel` | Reproduce a UI 1:1 or extract a design system spec from screenshots or links. |

### React

| Skill | What it does |
|---|---|
| `vercel-react-best-practices` | React / Next.js performance guidelines from Vercel. |
| `vercel-composition-patterns` | Component composition patterns. |
| `vercel-react-native-skills` | React Native guidelines. |
| `vercel-react-view-transitions` | Animations with the View Transition API. |
| `no-use-effect` | Always-on rule: no direct `useEffect`; use derived state, handlers, etc. |

### Vue

| Skill | What it does |
|---|---|
| `vue-best-practices` | Vue 3, Composition API, `<script setup>`, TypeScript. |
| `vue-options-api-best-practices` | Options API style. |
| `vue-jsx-best-practices` | JSX in Vue. |
| `vue-pinia-best-practices` | Pinia stores and state management. |
| `vue-router-best-practices` | Vue Router 4, guards, params. |
| `vue-testing-best-practices` | Vitest, Vue Test Utils, Playwright E2E. |
| `vue-debug-guides` | Runtime errors, warnings, SSR/hydration issues. |
| `create-adaptable-composable` | Composables that accept plain values, refs or getters. |

### Firecrawl (web research and scraping)

Require the [Firecrawl CLI](https://firecrawl.dev) and an API key.

| Skill | What it does |
|---|---|
| `firecrawl` | Entry point for any live-web task. |
| `firecrawl-search`, `firecrawl-scrape`, `firecrawl-map`, `firecrawl-crawl` | Search the web, read pages, list a site's URLs, bulk-extract a section. |
| `firecrawl-interact`, `firecrawl-agent` | Drive a browser (click, log in, paginate) or navigate autonomously. |
| `firecrawl-download`, `firecrawl-parse` | Save a site locally; convert local files to Markdown. |
| `firecrawl-alexandria`, `firecrawl-workflows` | Ready-made workflows, data APIs and indexes. |
| `firecrawl-developer-index` | Current library docs, release notes and issues. |
| `firecrawl-research-index`, `firecrawl-research-papers` | Academic papers and technical reports. |
| `firecrawl-deep-research`, `firecrawl-market-research` | Cited analytical and market reports. |
| `firecrawl-knowledge-base`, `firecrawl-knowledge-ingest` | Build reference docs or export docs sites to Markdown/JSON. |
| `firecrawl-qa`, `firecrawl-seo-audit`, `firecrawl-demo-walkthrough` | Test a live site, audit SEO, walk through product flows. |
| `firecrawl-website-design-clone` | Extract a site's visual system into DESIGN.md. |
| `firecrawl-dashboard-reporting`, `firecrawl-monitor`, `firecrawl-competitive-intel` | Read dashboards, watch pages for changes, track competitors. |
| `firecrawl-lead-gen`, `firecrawl-lead-research`, `firecrawl-business-contacts`, `firecrawl-company-directories` | Prospects, enrichment, published contacts, company lists. |
| `firecrawl-job-postings`, `firecrawl-shop`, `firecrawl-fantasy-sports` | Job search, product research, fantasy sports decisions. |

## Not included

- `playwright` is a local symlink into `~/.cc-switch` and is git-ignored.
- Go skills from the upstream collection were left out on purpose.

## Sources and licenses

Most third-party skills are copied unchanged from these repos, via [kychongdev/skills](https://github.com/kychongdev/skills):

- [mattpocock/skills](https://github.com/mattpocock/skills): engineering workflow skills (MIT)
- [miqdadbadjuber/anti-slop](https://github.com/miqdadbadjuber/anti-slop): `antislop*` (MIT)
- [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills): `vercel-*` (MIT)
- [vuejs-ai/skills](https://github.com/vuejs-ai/skills): Vue skills (MIT)
- [alejandrobailo/no-use-effect](https://github.com/alejandrobailo/no-use-effect): `no-use-effect` (no upstream license)
- Firecrawl skills from [Firecrawl](https://firecrawl.dev)

See each skill's `LICENSE` file or the `license` field in its `SKILL.md`.
