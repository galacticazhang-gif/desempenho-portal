# Desempenho

Internal portal for an Angola-based organization. Anyone who opens the site can read published performance policies and performance updates for four local leadership roles, and can comment without an account. Portuguese is the primary language; the interface also switches to Chinese.

The two modules are:

- **Publicação de políticas / 政策发布** — performance policies for Supervisor, Senior Leader, Leader, and Acting Leader.
- **Publicação de resultados / 业绩发布** — performance and results posts for the same roles, with a period and date.

The site shows **published** items only. Draft and archived records can remain in the database or in the import files, and they stay off the public pages. Sample items are marked **Exemplo / 示例**. They are demonstration text, not labour law and not an official policy.

Notion is the place to author the real text. This app does not connect to Notion. A later sync can write the same files this importer already reads. Import is the source of truth for title, body, roles, dates, and status. Comments stay in the portal. A comment can include an optional name; an empty name is shown as Visitante / 访客.

## Run locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3847](http://127.0.0.1:3847).

The first launch creates `data/desempenho.sqlite` and imports `content/policies` and `content/performance`. The database stays on disk across restarts. It is not committed.

To run the production build instead:

```bash
npm run build
npm start
```

`npm test` checks the importer.

Set `status: published` in a content file and run `npm run import` to show an item. `draft` and `archived` stay out of the site.

## Import content

```bash
npm run import
```

The command reads Markdown files and upserts them by slug:

- `content/policies/*.md` become policies
- `content/performance/*.md` become performance posts

A second import of an unchanged file does nothing. A changed file updates the same record and increases its version. Comments are kept. Files removed from the folder are not deleted from the portal.

If any file is invalid, nothing is written.

### Policy file

The slug and the file name must match. The Portuguese body comes first. Chinese, when you have it, starts at a line that contains only `:::zh`.

```markdown
---
slug: objetivos-trimestrais
title_pt: "Definição de objetivos trimestrais"
title_zh: "季度目标设定"
status: published
roles:
  - supervisor
  - leader
sample: false
author_pt: "Equipa de Desempenho"
author_zh: "绩效团队"
effective_date: "2026-01-15"
---

Texto em português.

:::zh

中文正文。
```

`status` is `draft`, `published`, or `archived`. `roles` is one or more of `supervisor`, `senior_leader`, `leader`, `acting_leader`. `effective_date` is required and uses `YYYY-MM-DD`. `sample: true` shows the example label. `title_zh`, `author_zh`, and the Chinese body are optional. If Chinese is missing, the Chinese interface shows the Portuguese text and says so.

### Performance file

Same shape, with a period instead of an effective date. Put these files in `content/performance`.

```markdown
---
slug: resultados-2026-t1
title_pt: "Resultados do 1.º trimestre de 2026"
title_zh: "2026年第一季度业绩"
status: draft
roles:
  - supervisor
  - leader
sample: false
author_pt: "Equipa de Desempenho"
author_zh: "绩效团队"
period_pt: "1.º trimestre de 2026"
period_zh: "2026年第一季度"
period_date: "2026-03-31"
---

Texto em português.

:::zh

中文正文。
```

`period_pt` and `period_date` are required. `period_zh` is optional.

Dates and times in the portal use Africa/Luanda (WAT, UTC+1).

## What people can do

Anyone can open the site, filter published items by leadership role, read them, and comment. There is no sign-in. There is no in-app editor for the body. Write the Markdown, then run `npm run import`.
