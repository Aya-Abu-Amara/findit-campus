<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Layout: pages in `src/routes`, shared UI in `src/components`, business rules in `src/services`, types in `src/models`, settings in `src/config/app.ts`, demo data in `src/data`. Why: the brief asks for pages, components, services and models kept separate.
- Rules (email validation, report expiry, search, form validation) are pure functions in `src/services`, tested in `src/test/rules.test.ts`. Why: they move unchanged to the backend stage.
- Sign-in is Lovable Cloud email + password in `src/services/authService.ts`; the only `onAuthStateChange` listener is in `src/routes/__root.tsx` and feeds `setSessionUser`. Pages use only `useAuth`, `signIn`, `signUp`, `signOut`. Why: one session source, no competing listeners.
- Reports are read and written from the browser client in `src/services/reportStore.ts` (`reportsQueryOptions`, `addReport`, `markReportFound`); ownership, the university-email check, expiry and found-time are enforced in the database (RLS + triggers on `public.reports`), never only in the UI. Why: the publishable key lets anyone call the API directly.
- The university email ending lives in two places that must change together: `src/config/app.ts` and the database function `public.is_university_email()`. Why: the form check is for messages, the database check is the real gate.
- Item photos go to the private `report-images` bucket under `<user id>/`, shown through signed links; `reports.image_path` stores the path, not a URL. Why: only signed-in university students may see photos.
- Sample reports (`src/data/sampleReports.ts`) are generated in memory and merged in `useReports`; they are never saved. Why: the owner asked to keep them while real reports are few.
- Search goes through `searchReports(reports, query, matcher)`. Why: a semantic matcher can be added later without changing pages.
- Signed-in pages live under `src/routes/_authenticated/`; the layout `src/routes/_authenticated.tsx` is `ssr: false`, checks the user in `beforeLoad` and redirects to `/` (the login page). Why: the session is in browser storage the server cannot read.
- Brand buttons and inputs use the class recipes in `src/components/styles.ts`. Why: consistent 52px pill buttons and field styling.
