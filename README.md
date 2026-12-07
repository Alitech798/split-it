# Split It

Split a bill with friends. Add who was there, what everyone had and a tip, and Split It tells each person what they owe.

Built to practise the full pipeline: Next.js app, Docker, GitHub and Vercel.

## Run it on your laptop

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Run it with Docker Compose

```bash
docker compose up --build      # start
docker compose down            # stop
```

## How it fits together

| File | Job |
| --- | --- |
| `components/SplitApp.tsx` | The screen you click on (runs in the browser) |
| `app/api/split/route.ts` | The backend: receives the bill, returns what everyone owes |
| `lib/split.ts` | The maths, worked out in cents so totals always add up |
| `app/page.tsx` | The home page, plus the environment badge in the footer |
| `app/api/health/route.ts` | Health check for testing deployments |

## Branches and deployments

| Branch    | What Vercel does      |
| --------- | --------------------- |
| `main`    | Production deployment |
| `preview` | Preview deployment    |

Work on `preview`, check the preview URL, then merge into `main` with a pull request.
