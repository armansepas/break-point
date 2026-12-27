# Saffron kitchen

Run from this directory with Docker Compose. The gateway listens on loopback only.

```sh
docker compose up --build -d
docker compose ps
docker compose logs -f relay consumer worker
```

Open http://127.0.0.1:3000 after startup. Use the default basket to create order 42 on a fresh volume. Submit twice with lunch-42. The second receipt has the same number. Change the quantity and retry to see a conflict. Use **New key** for another meal. Advance the first order through pickup and delivery to see revenue change.

Stop the worker before checkout to watch a job wait. Start it again and watch dispatch catch up.

```sh
docker compose stop worker
docker compose exec db psql -U saffron -c 'TABLE jobs'
docker compose start worker
docker compose down
```

Normal shutdown retains the database and Kafka volumes. To run the integration check, use a **new, empty** Compose project. Wait for the menu to load before running Python.

```sh
export SAFFRON_PORT=32181
docker compose -p saffroncheck up --build -d
python3 check.py
docker compose -p saffroncheck down
```

Read [the project guide](https://break-point-docs.vercel.app/docs/Saffron/_Saffron) for the walkthrough. The online world is a separate simulation. This Linux container lab uses one Kafka broker, one database, known local credentials and synthetic trip data. It deliberately omits real accounts, payment processing, TLS, redundancy and production operations. Keep it local and use only example data.
