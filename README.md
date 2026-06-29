# AI Admin Copilot

**Run your Shopify store smarter in 10 minutes a day.**

A behavior-driven AI assistant for Shopify merchants. Understand store issues, prioritize the top 3 actions, and fix product/admin tasks faster.

## Tech Stack

- **Next.js 14** (App Router) + TypeScript
- **Shopify Admin GraphQL API** + OAuth
- **Shopify App Bridge** + **Polaris**
- **Prisma** + **PostgreSQL**
- **OpenAI API**
- **Vercel** deployment-ready

## Quick Start (Mock Mode)

Mock mode runs without a real Shopify store or OpenAI key.

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env

# 3. Ensure MOCK_MODE=true in .env (default)

# 4. Set up database (requires PostgreSQL running)
npm run db:push
npm run db:seed

# 5. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to the dashboard with demo data.

## Project Structure

```
/app                    # Next.js App Router pages & API routes
  /api                  # REST endpoints (auth, chat, dashboard, actions, products)
  /dashboard            # Main dashboard
  /chat                 # AI Admin Chat
  /issues               # Product issue detection & AI fixes
  /actions              # Behavior-driven Action Center (top 3)
  /pricing              # Shopify Billing API plans & subscribe
  /settings             # App settings
/components             # Polaris UI components
/services
  /ai                   # AI layer (intent, SEO, tags, summaries)
  /actions              # Priority scoring & ranking
  /behavior             # Merchant behavior tracking
  /chat                 # Chat intent routing
  /dashboard            # Dashboard data aggregation
  /issues               # Product issue detection
  /shopify              # Shopify GraphQL client
/lib                    # Prisma, Shopify config, utils, hooks
/prisma                 # Schema & seed
/types                  # Shared TypeScript types
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `MOCK_MODE` | `true` to use mock products/orders (no Shopify needed) |
| `NEXT_PUBLIC_MOCK_MODE` | Same as above, exposed to client |
| `DATABASE_URL` | PostgreSQL connection string |
| `SHOPIFY_API_KEY` | Shopify app API key |
| `SHOPIFY_API_SECRET` | Shopify app API secret |
| `SCOPES` | OAuth scopes (default: products + orders + inventory) |
| `SHOPIFY_APP_URL` | Public app URL (e.g. `https://your-app.vercel.app`) |
| `OPENAI_API_KEY` | OpenAI API key for AI features |
| `OPENAI_MODEL` | Model name (default: `gpt-4o-mini`) |
| `BILLING_TEST_MODE` | `true` (default) for test charges; set `false` in production |

## Billing (Shopify Billing API)

Plans are configured in `lib/billing-plans.ts` and registered on the Shopify API client:

| Plan | Price | AI actions/day |
|------|-------|----------------|
| Free | $0 | 10 |
| Starter | $19/mo | 100 |
| Growth | $49/mo | Unlimited |
| Pro | $99/mo | Unlimited |

**Flow:** Pricing page → `POST /api/billing/subscribe` → Shopify confirmation URL → `GET /api/billing/callback` → plan synced to database.

In **mock mode**, plan changes apply locally without Shopify. With a real store, set `MOCK_MODE=false` and use `BILLING_TEST_MODE=true` during development (test charges appear in Shopify Admin but aren't billed).

Add your billing callback URL to allowed redirects if required: `https://your-domain.com/api/billing/callback`

## Connect a Real Shopify Store

1. Create a Shopify Partner app at [partners.shopify.com](https://partners.shopify.com)
2. Set **App URL** to `https://your-domain.com`
3. Set **Allowed redirection URL(s)** to `https://your-domain.com/api/auth/callback`
4. Set `MOCK_MODE=false` in `.env`
5. Add your API key and secret
6. Install via: `https://your-domain.com/api/auth?shop=your-store.myshopify.com`

## MVP Features

### Dashboard
- Store Health Score with breakdown & progress bar
- Today's Store Mission
- Top 3 recommended actions
- Revenue / order summary
- Product issues summary

### AI Admin Chat
- Intent classification (attention, inventory, SEO, tags, summary)
- Fetches live/mock Shopify data
- Concise business-friendly answers

### Product Issue Detection
Detects: missing images, SEO gaps, low inventory, drafts, weak titles, missing tags

### Action Center
- Priority formula: `impact + urgency + ease - friction`
- Max 3 primary actions (choice architecture)
- Status: pending / completed / ignored
- Behavior principles: goal gradient, loss aversion, Zeigarnik effect, tiny habits

### AI Product Fixes
- Generate SEO title & description
- Improve title & description
- Suggest tags
- **Preview → Confirm → Apply** workflow (no silent writes)

### Store Health Score
Weighted across product completeness, SEO, inventory, publishing, tags

## Deploy to Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables from `.env.example`
4. Provision PostgreSQL (Vercel Postgres, Neon, or Supabase)
5. Run `prisma db push` against production DB
6. Update Shopify app URLs to your Vercel domain

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/auth` | Start Shopify OAuth |
| GET | `/api/auth/callback` | OAuth callback |
| GET | `/api/dashboard` | Dashboard data |
| POST | `/api/chat` | AI chat message |
| GET/PATCH | `/api/actions` | List/update actions |
| GET | `/api/products/issues` | Product issues |
| POST | `/api/products/fix` | AI fix preview/apply |
| GET | `/api/billing/status` | Current plan & subscription |
| POST | `/api/billing/subscribe` | Start plan upgrade (returns confirmation URL) |
| GET | `/api/billing/callback` | Post-approval redirect handler |
| POST | `/api/billing/cancel` | Cancel subscription / downgrade to Free |

## License

MIT
