# PartnerFlow AI Dashboard

A lightweight GitHub Pages dashboard for the existing PartnerFlow n8n workflow and Supabase project.

## Data safety

- The dashboard opens in **Demo Data** mode. It uses fictional sample records embedded in `app.js`.
- Demo records are not inserted into Supabase.
- Existing Supabase rows are not deleted or modified by loading the dashboard.
- Choose **View live data** to query the configured Supabase `Partner` table.
- Real enquiry submission is disabled in demo mode.

## Configure Supabase and n8n

1. Open `config.js`.
2. Keep the existing Supabase project URL if it is still your project.
3. Replace `PASTE_YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY_HERE` with the project's **anon/public (publishable) key** from Supabase Project Settings → API.
4. Keep the n8n URL current. The current value is a Cloudflare Quick Tunnel URL and may change when the tunnel restarts.
5. Never put a Supabase `service_role` key or any private credential in this public repository.

The dashboard reads from the `Partner` table. The public/anon key must have appropriate Row Level Security (RLS) policies. Do not disable RLS just to make the dashboard work.

## n8n webhook settings

The webhook is configured in the dashboard as a POST request. In the n8n Webhook node:

- HTTP method: POST
- Path: `sally-webhook`
- Use the Production URL.
- Add the exact GitHub Pages origin to Allowed Origins (CORS), e.g. `https://merbanali-18.github.io`.
- Keep the workflow active and the Cloudflare tunnel running.

The form sends JSON fields: `enquiry_id`, `full_name`, `business_email`, `company_name`, `country`, `enquiry_type`, `estimated_budget`, `phone`, `company_website`, `partnership_details`, `consent`, and `source`.

The workflow must map these fields from the Webhook node's JSON body to the matching Supabase columns. Confirm the actual column names before mapping.

## Publish with GitHub Pages

1. In GitHub, open Settings → Pages.
2. Under Build and deployment, choose **GitHub Actions** as the source.
3. Pushes to `main` will run the workflow in `.github/workflows/pages.yml`.
4. The dashboard URL will be `https://merbanali-18.github.io/partnerflow-ai/`.

## Important

This is a static frontend. It cannot securely hold privileged database credentials. Use only the Supabase anon/public key with RLS policies. n8n and Supabase remain separate services; GitHub Pages hosts only the dashboard interface.
