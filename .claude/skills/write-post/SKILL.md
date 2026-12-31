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
2. **Gather material**:
   - Take the purpose, readers, emphasis, tone, and exclusions from the input and judge every later choice by them.
   - If the input is a draft, first suggest what to emphasize and what to cut or shorten, each with a reason.
   - If the post is about work done in this repo, take facts from git history and `HISTORY.md` before asking.
   - Offer to search past Claude Code sessions for decisions, failures, and quotes. It is slow, so do it only if the user agrees; an input that names sessions as material already agrees. Read the user's messages and answers first. Never copy secrets found there.
   - When there are many candidate topics, don't cover them all. Pick the 3 or 4 that the user worked on directly and whose process (prediction, comparison, root cause, test, choice) is on record. Drop work mostly done by AI, unless working with AI is the subject. Topics the input emphasizes stay. List the dropped candidates in the outline.
   - Save collected material to `docs/private/<topic>-material.md` (git-ignored); rename it to `<slug>-material.md` once the slug is approved.
   - Recount figures right before writing, and check in the original record that an anecdote happened the way you tell it.
   - Ask only for what the post needs and you still lack. Never invent experiences, numbers, results, or quotes. Leave out anything you could not confirm.
3. **Outline approval**: show the purpose, readers, and tone you took from the input, then the title, slug, post type, section headings, tags, the opening quote, and the cover concept.
   - Under each heading, say in one line what the reader learns. Leave out sections that don't serve the purpose; how the work was done, including friction with AI, gets a section only when it is the subject of the post.
   - Propose body images only where the reader needs one to understand the post (a flow, a structure, a comparison of numbers, a screen behavior), each with its position and reason.
   - List the personal circumstances you plan to keep (money, leaving a job, health, family) so the user can drop them before the draft.
   - Ask here, all at once, for the user's own judgment for the closing and for facts you could not confirm.
   - Get approval.
4. **Write**: write `web/content/posts/<slug>.md`, then create the images as described in "Images". Copy files the user supplied into `web/content/assets/<slug>/` and reference them as `![그림 N. 한 문장.](../assets/<slug>/<file>)`, each on its own line with a blank line above and below.
5. **Check**: `cd web && npm run check:content`. Fix the problems. If you judge one a false positive, don't work around it; tell the user with your reasoning. Then check the post against "Writing rules" and "Recommended patterns" yourself, and fix what misses or tell the user why you kept it. Finally, reread it as someone seeing the project for the first time:
   - Do the title and the `##` headings alone say what the post is about?
   - Is the opening quote understandable with nothing before it?
   - Does each section say what the feature is before it gets to the problem?
   - Is any term the readers already know explained in parentheses?
   - Does the body really cover every tag?

   If this reread changed the post, run `check:content` again.
6. **Preview**: ask the user to check `http://localhost:3000/blog/<slug>`. Use the server on port 3000 only after confirming it is this checkout's `next dev` (not `next start`, another worktree, or another project); otherwise run `npm run dev` in `web` in the background and give the user the port it actually gets. Apply requested changes and check again. When done, stop only the server you started.
   - Treat a comment on one sentence as a comment on the whole post: fix every similar place and show each change as before and after.
   - A request about how the site looks, not the text, is a code change in `web/`. Tell the user it applies to every post and ships separately.
7. **Publish**: show the sensitive information review below and the list of files to upload, and run this **only after explicit approval**. The paths on `commit` keep other staged changes out. Drop `assets/<slug>` if the post has no changed images.
   ```bash
   git -C web/content add posts/<slug>.md assets/<slug>
   git -C web/content commit -m "post: <title>" -- posts/<slug>.md assets/<slug>
   git -C web/content log --name-only --format='### %s' '@{u}..HEAD'
   git -C web/content push
   ```
   If `log` lists any other commit or file, don't push; tell the user. No AI attribution in the commit message.
8. **Report**: pushing alone does not show the post on the site. It needs a deploy (merge to `main`, or run the Deploy workflow by hand), then the user turns on visibility in `/admin/posts` and changes the publish date there if needed.

## Images

- Every post gets a cover. Generate a body image only when the post needs it to be understood and the user approved it in the outline, or when the user asks for one. Use images the user supplied as they are.
- Show a screen behavior with a real screenshot, not a generated image. Capture it with sample data, crop it to the part the text describes, save it as `web/content/assets/<slug>/<name>.png` and keep that file, don't change production data or the user's login, and remove the temporary files and servers you made for it.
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
- Tags name topics the body actually covers; recheck them when a section is cut. Don't tag the site itself (`perfan`).
- The slug is the file name, lowercase kebab-case. It keys the visibility state, so never change it after publishing.
- `date` is the writing date. The publish date is changed in the admin page. Keep `date` when editing an existing post.

## Writing rules

- Write the post in Korean **합니다체**.
- Write for a reader who has never seen this project:
  - Replace names only the user knows (skill names, internal files, branch names) with what they do.
  - Explain the project's features and situation in sentences, before the problem that involves them.
  - Explain a term in parentheses at first use only when this post's readers would not know it, like `Lighthouse(웹 페이지 품질 측정 도구)`. In a post for developers, everyday developer terms (React, JPA, psql, LAZY) need no explanation.
- Name the title and headings after the subject and the problem or the work, not after a surprise or a feeling: "2번일 줄 알았던 쿼리는 30번이었습니다" → "음악 검색에서 반복되는 조회 줄이기".
- Frame the title, introduction, and closing around what was done, not what the writer lacks. Don't hide limits, but state them plainly, once. When you shorten the user's own judgment, show the change as before and after in your reply, not in the post.
- Write like notes on what was found while looking into something, not like a research paper.
- Cut details that don't support the main point, such as exact durations, error codes, setup steps, and secondary metrics. One number per claim is enough.
- Keep personal circumstances to what the story needs, in neutral words, even if the input tells them in full: "이사와 겹쳐 밤을 새워 가며 겨우 끝냈습니다" → "어렵게 마무리했습니다".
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
- One blockquote (`>`) in the introduction, quoting something actually said that makes sense on its own. If there is no such quote, use the question the post answers.
- When the post covers several problems, list them in the introduction.
- Return to the conclusion stated in the introduction when closing.
- For key results only, show numbers as before and after, like "3건 → 94건".

## Default structure by type

| Type | Flow |
|---|---|
| Problem solving | opening quote → problem → groundwork → solutions (each: the feature → problem → reproduction → cause → choice and why → limits) → result in numbers → what remains → closing |
| Design / decision | background → options → reason for the choice → result |
| Retrospective / essay | no fixed frame, follow the flow |

Don't use these words as headings; name them after the content. Skip stages with nothing to say.

## Sensitive information review

The check command only finds fixed-format strings, so read and judge these yourself, including text inside images.

- Names of companies, customers, or colleagues, or descriptions that identify them
- Internal code, internal URLs or system names, information in screenshots
- Unpublished figures and schedules

If any apply, generalize the wording and tell the user what changed.
