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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## KitFlow
- Sample/demo data lives in src/lib/kitflow-data.ts; prices are stored in USD and converted for display via formatPrice — one source of truth for currency.
- Doors A/B/C are routes /exporter, /buyer, /maker; demo has no auth by request.
- Persistence: tables orders, makers, karigar_jobs, proof_logs on Lovable Cloud; RLS on with no anon policies — all reads/writes go through server functions in src/lib/kitflow.functions.ts using the admin client (demo has no sign-in). Add per-user policies when auth arrives.
- Proof photos are stored as downscaled JPEG data URLs in proof_logs.image_data (≤1024px) to avoid a storage bucket for now.
