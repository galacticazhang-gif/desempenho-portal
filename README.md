# Desempenho

Internal portal for an Angola-based organization. The public site is English only. Anyone who opens it can read published performance policies and performance updates for four local leadership roles, and can comment without an account.

There is no sign-in and no language switch. Supervisor, Senior Leader, Leader, and Acting Leader are filters for the list. They do not control who can open the site.

The two sections are:

- **Performance policies** — guidance for those roles.
- **Performance results** — performance and activity posts for the same roles, with a period and a date.

The site shows **published** items only. Draft and archived records can remain in the database or in the import files, and they stay off the public pages. Sample items are marked **Example**. They are demonstration text, not Angolan labor law and not an official policy.

Import files may still keep Portuguese and Chinese source text. Visitors do not see that text. They see the English title, author, period, and the English body.

Comments stay in the portal. A comment can include an optional name. An empty name is shown as Visitor.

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

`npm start` also listens on port 3847. `npm test` checks the importer.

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

The slug and the file name must match. Text before the first `:::zh` or `:::en` marker is kept as source. The portal displays `title_en`, `author_en`, and the body after a line that contains only `:::en`.

```markdown
---
slug: quarterly-goals
title_pt: "Definição de objetivos trimestrais"
title_zh: "季度目标设定"
title_en: "Setting quarterly goals"
status: published
roles:
  - supervisor
  - leader
sample: false
author_pt: "Performance team"
author_zh: "绩效团队"
author_en: "Performance team"
effective_date: "2026-01-15"
---

Portuguese source text, not shown on the site.

:::zh

中文源文，不在页面上显示。

:::en

English text visitors read.
```

`status` is `draft`, `published`, or `archived`. `roles` is one or more of `supervisor`, `senior_leader`, `leader`, `acting_leader`. `effective_date` is required and uses `YYYY-MM-DD`. `sample: true` shows the Example label. `title_pt` is required by the importer. `title_zh`, `author_zh`, and the `:::zh` section are optional source text.

### Performance file

Same shape, with a period instead of an effective date. Put these files in `content/performance`.

```markdown
---
slug: results-2026-q1
title_pt: "Resultados do 1.º trimestre de 2026"
title_en: "Results for the first quarter of 2026"
status: draft
roles:
  - supervisor
  - leader
sample: false
author_en: "Performance team"
period_pt: "1.º trimestre de 2026"
period_en: "First quarter of 2026"
period_date: "2026-03-31"
---

Portuguese source text.

:::en

English text visitors read.
```

`period_pt` and `period_date` are required. `period_en` is what visitors see as the period name. `period_zh` is optional.

Dates and times in the portal use Africa/Luanda (WAT, UTC+1) and are formatted in English.

## What people can do

Anyone can open the site, filter published items by leadership role, read the English text, and comment. There is no sign-in. There is no in-app editor for the body. Write the Markdown, then run `npm run import`.
