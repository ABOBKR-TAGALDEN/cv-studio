# CV Studio

Bilingual (Arabic / English) CV builder with an AI assistant powered by DeepSeek.
Chat with the assistant or edit by hand, pick from eight templates (three built for applicant
tracking systems), and export a text-based, ATS-readable PDF.

**Live: [abobkrtagalden.com/projects/cv-studio](https://abobkrtagalden.com/projects/cv-studio/)** · the hosted demo runs the editor and export; the AI assistant needs its own server and a DeepSeek key

| Templates | Arabic CV |
|---|---|
| ![CV Studio template gallery](docs/screenshots/cv-templates.webp) | ![An Arabic CV in CV Studio](docs/screenshots/cv-arabic.webp) |


## Features

- **Assistant** — DeepSeek V4 Pro (or V4.1 Flash) interviews you, imports an old CV, tailors the CV to a
  job posting and recommends a template. It edits the CV through tool calls you can see in the
  preview and revert in one click.
- **Templates** — `ats-classic`, `ats-modern`, `ats-graduate` (single column, standard headings, no
  photo or icons) plus five designed templates. The gallery ranks them for your role and for how you apply.
- **ATS check** — local completeness checks with one-click fixes, and a warning when the chosen
  template is not parser-friendly.
- **Export** — text PDF through the print dialog (ATS-safe), image PDF, PNG and JSON backup/restore.
- **Workspace** — Arabic/English UI independent of the CV language, light/dark theme, undo/redo,
  autosave to `localStorage`, responsive down to phones.

## Quick start

```bash
npm install
cp .env.example .env   # then set DEEPSEEK_API_KEY
npm run dev            # http://localhost:5173
```

Without a key the app still works; the assistant panel shows setup steps instead.

| Script              | What it does                                              |
| ------------------- | --------------------------------------------------------- |
| `npm run dev`       | Vite dev server with the `/api` routes mounted            |
| `npm run build`     | Type-check and build the client into `dist/`              |
| `npm start`         | Production server: serves `dist/` and `/api` (Node ≥ 22.18) |
| `npm test`          | Unit, component and API tests (Vitest)                    |
| `npm run lint`      | Oxlint                                                    |
| `npm run typecheck` | `tsc -b` for client and server                            |

## Architecture

```
shared/                 Code used by both sides
  templateCatalog.ts    Template metadata + deterministic recommender
  assistantProtocol.ts  Models, tool schemas, system prompt, request/response types
server/
  chatHandler.ts        /api/health and /api/chat (validation, rate limit, streaming proxy)
  vitePlugin.ts         Mounts the handler on the Vite dev/preview server
  index.ts              Standalone production server
src/
  state/                Document store (undo/redo, debounced autosave), theme
  features/assistant/   Streaming client, SSE parser, tool executor, chat UI
  components/           Shell, editor, templates, gallery, style, review, preview
  lib/                  Normalisation of untrusted data, storage, export
```

**Assistant request flow.** The browser sends the conversation plus the current CV (photo stripped)
to `/api/chat`. The server rebuilds every message from an allowlist, adds its own system prompt and
tool schemas, and streams DeepSeek's SSE response back unchanged. When the model calls a tool
(`set_experiences`, `apply_template`, …) the browser applies it to the CV with the pure
`executeToolCall`, returns the result to the model, and repeats (up to 8 rounds). Each turn keeps a
snapshot so its changes can be reverted.

**Security.** The API key lives only in the server environment. Clients cannot send system messages
or choose tools, request bodies are capped at 512 KB, model ids are allowlisted, and `npm start`
rate-limits `/api/chat` per IP. All imported or model-produced data goes through `lib/normalize.ts`
before it reaches the UI.

## Templates and ATS guidance

Most large employers screen applications with an ATS (Workday, Taleo, Greenhouse, Lever, iCIMS).
Parsers handle single-column documents with standard section headings best. Multi-column layouts,
tables, text boxes, icons and photos can scramble or drop content. The ATS templates follow those
rules: contact details in the body, one date format, simple bullets and a text-based PDF. Designed
templates are for CVs that go straight to a person, or for creative roles.

The **Export → PDF (text)** option uses the browser's print engine, so text stays selectable and
machine-readable. **PDF (image)** is pixel-exact but rasterised, which parsers cannot read.

## Testing

`npm test` runs 66 tests covering data normalisation, the tool executor, SSE parsing and streaming,
template rendering (including ATS structural rules), the recommender, and the API handler against a
fake DeepSeek server.

---

Built by **Abobkr Tagalden** (أبوبكر تاج الدين), software engineer and founder of [XORA](https://xora.business) · [abobkrtagalden.com](https://abobkrtagalden.com) · [LinkedIn](https://www.linkedin.com/in/abobkr-tagalden-11091438a)
