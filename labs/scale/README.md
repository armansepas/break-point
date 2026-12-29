# Olive Kitchen

Follow [Scaling Saffron](../../content/notes/Scaling%20Saffron/_Scaling%20Saffron.mdx) from an empty directory, or run this finished practice build with Docker Compose.

```sh
docker compose up --build -d
docker compose ps -a
# Open http://127.0.0.1:3080
docker compose exec api node --input-type=module -e 'console.log(await (await fetch("http://127.0.0.1:4000/ready")).text())'
docker compose down
```

Use only disposable data. Automated tests run in a separate project. The sample stock persists across restarts. To start an independent exercise use a new Compose project name with `-p` after stopping the old one.

For Redis and monitoring run `CACHE_URL=redis://cache:6379 docker compose --profile cache --profile observe up -d`. Restart the API if it came up before Redis. Prometheus listens on loopback port 9090 and Grafana on 3081. Stop with `docker compose --profile cache --profile observe down`.

The lab accepts anonymous sample orders and uses a practice database password. Keep it private. It does not authorize users, collect money, upload files or dispatch food. Stripe and S3 adapters are exercises tested offline. Never set production credentials here.

## Test the shop

From this directory on Ubuntu with Node 24.22.3, run:

```sh
npm ci
npm run check
npm test
npm run test:coverage
npx playwright install --with-deps chromium --only-shell
npm run test:stack
```

The first four commands need no Docker or external accounts. For the last command, your regular user needs access to Docker with Compose supporting `!override`. Run it on a disposable Linux development machine or the included Ubuntu CI job. Do not run npm as root. Playwright normally uses its installed Chromium. Set `CHROMIUM_PATH` only to use a trusted, already installed executable.

| Command | What it checks |
| --- | --- |
| `npm run test:watch` | Rerun affected fast tests while editing. |
| `npm test -- -t "delivery disappears"` | Select one example by test title. |
| `npm run test:coverage` | Fast suite with a local HTML report in `coverage/index.html`. |
| `npm run test:integration` | Real PostgreSQL and Redis, including migrations, worker leases and signed fixtures. |
| `npm run test:e2e` | Fresh deployment, readiness, desktop and mobile-width Chromium, HTTP, metrics and restored data. |
| `npm run test:stack` | Integration and end-to-end checks together. Run the fast suite separately. |

The stack script creates a new Compose project with random loopback ports and its own volumes. Its exit trap removes only that project. Browser traces from failures stay under `test-results/`. Open one with `npx playwright show-trace path/to/trace.zip`. Treat traces as sensitive. The payment tests use fake credentials and intercept creation at the SDK boundary. S3 signing is offline.
