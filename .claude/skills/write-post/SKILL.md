---
name: write-post
description: Turn an inspiration (free text, notes, links) into a blog post with a cover image, check and preview it, and publish it to perfan-content. Also used to edit existing posts.
disable-model-invocation: true
argument-hint: <inspiration: free text, notes, links>
---

# Write a blog post

Write everything the user sees in Korean: replies, questions and option labels, the outline, the post (title, summary, body, alt text), and the content commit message. This file lives in a public repository, so never write real sensitive terms such as company names here.

Input: $ARGUMENTS

## Procedure

1. **Prepare**: `git -C web/content pull --ff-only`. Reuse tag names from the existing posts in `web/content/posts`. If the input is empty, ask what to write about and stop.
2. **Ask for missing facts**: ask only for what the post needs and the input lacks. Never invent experiences, numbers, results, or quotes. Leave out anything you could not confirm.
3. **Outline approval**: show the title, slug, post type, section headings, tags, and the cover concept. Propose body images only where the reader needs one to understand the post (a flow, a structure, a comparison of numbers), each with its position and reason. Get approval.
4. **Write**: write `web/content/posts/<slug>.md`, then create the images as described in "Images". Copy files the user supplied into `web/content/assets/<slug>/` and reference them as `![그림 N. 한 문장.](../assets/<slug>/<file>)`, each on its own line with a blank line above and below.
5. **Check**: `cd web && npm run check:content`. Fix the problems. If you judge one a false positive, don't work around it; tell the user with your reasoning. Then check the post against "Recommended patterns" yourself, and fix what misses or tell the user why you kept it.
6. **Preview**: run `npm run dev` in `web` in the background and ask the user to check `http://localhost:3000/blog/<slug>`. Apply requested changes and check again. When done, stop only the server you started.
7. **Publish**: show the sensitive information review below and the list of files to upload, and run this **only after explicit approval**.
   ```bash
   git -C web/content add posts/<slug>.md assets/<slug>
   git -C web/content commit -m "post: <title>"
   git -C web/content push
   ```
   No AI attribution in the commit message.
8. **Report**: pushing alone does not show the post on the site. After a deploy, the user turns on visibility in `/admin/posts` and changes the publish date there if needed.

## Images

- Every post gets a cover. Generate a body image only when the post needs it to be understood and the user approved it in the outline, or when the user asks for one. Use images the user supplied as they are.
- Put each body image right after the paragraph it explains, as its own paragraph (blank lines around it). Its alt text is shown as the caption: write it as `그림 N. 한 문장.`, numbered from 1 in order of appearance.
- Generate with Gemini: `cd web && npm run image -- <slug> <name> "<subject>"`. It writes `web/content/assets/<slug>/<name>.png`; names starting with `cover` are 1200×630, others 1200 wide. Each call is billed.
- The script needs `GEMINI_API_KEY` in `web/.env.local`. If it is missing, ask the user to add it. Never read, print, or write the key yourself.
- The base style lives in `web/scripts/generate-image.mjs`. Write only the subject, in English: concrete objects and actions that show the post's main point, not a generic metaphor. If the user wants a different style for one image, say so in the subject; to change the default, edit the script.
- The subject is sent to Google, so it must pass the sensitive information review.
- Open every image with Read and check for garbled text, broken shapes, and whether it matches the post before showing it. To offer an alternative without overwriting, use a new name such as `cover-2`, and delete the unused files before publishing.
- Ask for text only in a requested diagram, in short Korean labels, and verify every label.

## Post format

```markdown
---
title: 제목
date: YYYY-MM-DD
summary: 목록에 보이는 한두 문장
tags: [tag-a, tag-b]
cover: ../assets/<slug>/cover.png
---
```

- `title`, `date`, `summary`, and `cover` are required; `cover` must not be SVG. Quote values containing `:`.
- `title` is at most 32 characters including spaces (it must fit two lines on desktop); `check:content` fails above that.
- The slug is the file name, lowercase kebab-case. It keys the visibility state, so never change it after publishing.
- `date` is the writing date. The publish date is changed in the admin page. Keep `date` when editing an existing post.

## Writing rules

- Write the post in Korean **합니다체**.
- Use only `##` and `###` headings: no H1 (`#`), no `####` or deeper. The table of contents is built from them. `##` headings may carry a number.
- No horizontal rules (`---`) or italics. Separate sections with headings and emphasize with bold only.
- Keep lists one level deep, one sentence per item.
- Use inline code only for commands, options, and field names.
- GFM only. Raw HTML and callout syntax do not render.
- Give code blocks a language.
- Cut exaggeration and stock openings and closings. Keep the user's wording and judgment, and don't state conclusions more strongly than the user does.

## Recommended patterns

The check does not enforce these. Never invent facts to satisfy one.

- Paragraphs of 2 to 5 sentences; transition paragraphs of 1 or 2.
- Bold only on the key phrase of a paragraph, around 10 places in a post.
- One blockquote (`>`) in the introduction, quoting something actually said. If there is no real quote, use the question the post answers.
- Return to the conclusion stated in the introduction when closing.
- Show numbers as before and after, like "3건 → 94건".

## Default structure by type

| Type | Flow |
|---|---|
| Problem solving | opening quote → problem → groundwork → solutions (each: problem → cause → solution → limits) → result in numbers → what remains → closing |
| Design / decision | background → options → reason for the choice → result |
| Retrospective / essay | no fixed frame, follow the flow |

Don't use these words as headings; name them after the content. Skip stages with nothing to say.

## Sensitive information review

The check command only finds fixed-format strings, so read and judge these yourself, including text inside images.

- Names of companies, customers, or colleagues, or descriptions that identify them
- Internal code, internal URLs or system names, information in screenshots
- Unpublished figures and schedules

If any apply, generalize the wording and tell the user what changed.
