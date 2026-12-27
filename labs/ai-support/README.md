# A support desk without a provider

Copy the files to an empty scratch directory. Each exercise uses canned replies. No credentials, customer records or network calls are needed after installing dependencies.

## TypeScript

Use Node 24. The first assertion asks a clarifying question. The next checks reject a fake refund and another customer's order. The last loop prints the partial and complete screen.

```sh
npm init -y
npm install ai@7.1.21 zod@4.6.7
npm install -D typescript@7.1.2 @types/node@26.6.12
npx tsc --noEmit --strict --module nodenext --target es2023 --types node --skipLibCheck desk.mts
node desk.mts
```

## Python

The five printed results should be ask, accepted, unavailable, review, review. Three more checks alternate two conversations in a single process.

```sh
python3.13 -m venv .venv
.venv/bin/python -m pip install langchain==1.7.1 langchain-core==1.9.7 langgraph==1.3.6 pydantic==2.14.4
.venv/bin/python desk.py
```

Try changing the fourth fixture to a valid status lookup for 42. Predict which assertion fails before running it. Neither script measures a real model's accuracy.
