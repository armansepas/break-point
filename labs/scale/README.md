# Olive Kitchen

Follow [Scaling Saffron](../../content/notes/Scaling%20Saffron/_Scaling%20Saffron.mdx) from an empty directory, or run this finished practice build with Docker Compose.

```sh
docker compose up --build -d
docker compose ps -a
# Open http://127.0.0.1:3080
docker compose exec api node --input-type=module -e 'console.log(await (await fetch("http://127.0.0.1:4000/ready")).text())'
docker compose exec -e TEST_DATABASE_URL=postgres://postgres:practice@db/lunch api npm test
docker compose down
```

Use only this disposable lab database. Tests create and remove a random schema. The sample stock persists across restarts. To start an independent exercise use a new Compose project name with `-p` after stopping the old one.

For Redis and monitoring run `CACHE_URL=redis://cache:6379 docker compose --profile cache --profile observe up -d`. Restart the API if it came up before Redis. Prometheus listens on loopback port 9090 and Grafana on 3081. Stop with `docker compose --profile cache --profile observe down`.

The lab accepts anonymous sample orders and uses a practice database password. Keep it private. It does not authorize users, collect money, upload files or dispatch food. Stripe and S3 adapters are exercises tested offline. Never set production credentials here.
