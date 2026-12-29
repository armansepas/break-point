# Library review, 2026-12-29

Use this record to resume the review one chapter at a time. Each subject link opens its map. The middle column suggests a task for a reader to try without looking at the answer. The last column identifies a concrete test or source review that remains open. A single test cannot certify the entire subject.

## Scope and evidence

This pass started at `f74da6f`. Comparing lesson bodies after removing metadata and reading footers found edits in all 633 original concept, how-to, scenario and capstone pages, all eight reference lists, all 168 interview files and all 81 maps. The original JavaScript game was preserved. For some older interview files the new material is a single additional incident. Individual questions still need separate review.

The 52 subject journeys contain 1,116 pages, including 789 teaching chapters, 205 interview files, 113 maps, eight lists and the game. The catalog has 2,000 interview questions and eleven existing game challenges. All 1,460 previous challenge identities, prompts, hints, difficulties, rewards and lesson targets were compared with the starting manifest. Examples in the lessons identify their runtime, scope and sources. Most deployment and provider cases remain exercises.

The static export contained 10,468 links to sections on study pages. All targets resolved. A Chromium sample from each of the 52 topic maps exercised either desktop preview and keyboard navigation, phone access or a script-free link. The homepage was checked at 390 and 1,280 pixels. All 64 game tests passed. The shared checkout and isolated build produced the same manifest except for generation time. These checks do not certify every interactive example or every official reference branch.

## How to continue

1. Select a subject and open its official navigation and release history. List undocumented operations before checking the current chapters.
2. Find each existing chapter by its immutable ID in the [page ledger](vault-review.md). Check the source, trace, alternative, failure, independent task and answer using the [review tests](review.md).
3. Record the exact section and evidence in the map. Keep inaccessible references and unrun experiments open. Record a partial result even when the document compiles and the reader can reach it.

## Foundations

| Subject | Practice | Still to verify |
| --- | --- | --- |
| [Programming Fundamentals](../../../content/notes/Programming%20Fundamentals/_Programming%20Fundamentals.mdx) | Explain a queue wrap, graph tie and failed invariant without language-specific shortcuts. | Compare the explanations against every linked first-use term, including edge cases in old exercises. |
| [Git](../../../content/notes/Git/_Git.mdx) | Reproduce a faulty merge, preserve unrelated work and recover a release. | Verify remote protection, concurrent pushes and hosted review with disposable accounts. |
| [Code Quality](../../../content/notes/Code%20Quality/_Code%20Quality.mdx) | Reproduce unsafe import cleanup and compare exit codes. | Run editor integrations and hooks on a fresh machine and compare with hosted CI. |
| [Turborepo](../../../content/notes/Turborepo/_Turborepo.mdx) | Explain what a cache hit does and which inputs invalidate it. | Check shared caches across isolated runners and an interrupted publication. |
| [Networking](../../../content/notes/Networking/_Networking.mdx) | Trace delivery through local links, routing and service names. | Capture a dual-stack failover on a real test network. |
| [Web Platform](../../../content/notes/Web%20Platform/_Web%20Platform.mdx) | Separate a blocked POST from a committed but hidden response. | Repeat the Chromium traces across browser engines and cross-site cookie policies. |

## Frontend

| Subject | Practice | Still to verify |
| --- | --- | --- |
| [JavaScript](../../../content/notes/JavaScript/_JavaScript.mdx) | Reproduce changed ordering, resource cleanup, retries and Unicode edge cases. | Audit the remaining language and host API branches, including browser scheduling. |
| [TypeScript](../../../content/notes/TypeScript/_TypeScript.mdx) | Test rejected assignments, stale declarations and a packaged consumer. | Run a matrix of compiler versions and published resolution modes. |
| [React](../../../content/notes/React/_React.mdx) | Trace hydration, render identity, Suspense and stale updates. | Collect production profiles and verify assistive technology behavior. |
| [Next.js](../../../content/notes/Next.js/_Next.js.mdx) | Compare native and enhanced form submission, streamed failures and stale quotes. | Verify buffering, multiple server instances and cache invalidation through a deployed proxy. |
| [Zod](../../../content/notes/Zod/_Zod.mdx) | Compare unknown keys, parsed defaults and generated contracts. | Check recursive exports, asynchronous codecs and a larger migration corpus. |
| [TanStack Form](../../../content/notes/TanStack%20Form/_TanStack%20Form.mdx) | Reproduce a dirty value returning to its default and a publish intent disappearing. | Exercise custom controls with keyboard, focus recovery and real server validation. |
| [TanStack Query](../../../content/notes/TanStack%20Query/_TanStack%20Query.mdx) | Diagnose a stale cache after a write and a replayed operation. | Test persistence migration, multi-tab reconnect and a cold hydration failure. |
| [nuqs](../../../content/notes/nuqs/_nuqs.mdx) | Round-trip an address and restore a view with browser history. | Check router-specific behavior across adapters and conflicting history updates. |
| [Zustand](../../../content/notes/Zustand/_Zustand.mdx) | Distinguish store scope, selector changes and persisted state. | Verify migrations on real saved browser state across multiple open tabs. |
| [Tailwind CSS](../../../content/notes/Tailwind%20CSS/_Tailwind%20CSS.mdx) | Inspect generated styles and a missing class. | Exercise additional build integrations and supported browser versions. |
| [shadcn ui](../../../content/notes/shadcn%20ui/_shadcn%20ui.mdx) | Trace local component ownership and interaction behavior. | Test keyboard, touch and screen readers after a registry update. |
| [Front-end Interview](../../../content/notes/Front-end%20Interview/_Front-end%20Interview.mdx) | Answer the changed-condition case in each bank and follow its lesson link. | Review every older answer independently and test accessible interaction paths. |
| [Saffron](../../../content/notes/Saffron/_Saffron.mdx) | Run the courier race and identify the first durable effect. | Verify full handoff and external notifications across process failure. |

## Backend & data

| Subject | Practice | Still to verify |
| --- | --- | --- |
| [Node Backend](../../../content/notes/Node%20Backend/_Node%20Backend.mdx) | Compare middleware ordering, POST variants, worker transfer and duplicate receipts. | Audit every remaining Node reference branch and test worker recovery against external effects. |
| [Hono](../../../content/notes/Hono/_Hono.mdx) | Follow each middleware row to its request and failure example. | Verify adapter-specific deployment, proxy behavior and third-party middleware. |
| [Better Auth](../../../content/notes/Better%20Auth/_Better%20Auth.mdx) | Follow a session through invalidation and database lookup. | Run provider-specific redirects, rotation and cross-instance revocation. |
| [Auth Concepts](../../../content/notes/Auth%20Concepts/_Auth%20Concepts.mdx) | Separate token acceptance from current authorization. | Test actual distributed cache invalidation and delayed writes across instances. |
| [SQL](../../../content/notes/SQL/_SQL.mdx) | Check duplicate joins, nulls, constraints and reconciliation. | Compare isolation and execution plans on the intended engines and distributions. |
| [PostgreSQL](../../../content/notes/PostgreSQL/_PostgreSQL.mdx) | Rehearse staging, transaction conflicts and restore verification. | Exercise replication cutover, recovery objectives and failback under load. |
| [Caching](../../../content/notes/Caching/_Caching.mdx) | Trace freshness, stale responses and invalidation races. | Repeat cache tests through a deployed CDN with multiple clients. |
| [Elasticsearch](../../../content/notes/Elasticsearch/_Elasticsearch.mdx) | Recover an index and compare aliases, rollover and ingestion behavior. | Check multiple nodes, timed retention and actual replica loss. |
| [Drizzle ORM](../../../content/notes/Drizzle%20ORM/_Drizzle%20ORM.mdx) | Test rollback and idempotent reservations with concurrent connections. | Verify replica lag and driver-specific retry behavior against separate servers. |
| [MongoDB](../../../content/notes/MongoDB/_MongoDB.mdx) | Recover a receipt and resume a change stream. | Verify real elections, chunk migration and placement across shards. |
| [SQLite](../../../content/notes/SQLite/_SQLite.mdx) | Check conflict handling, busy readers and a restored copy. | Verify power-loss recovery on the target filesystem and embedded client. |
| [Kafka](../../../content/notes/Kafka/_Kafka.mdx) | Trace source position, committed offset and duplicated business effects. | Test a multi-broker rolling upgrade and leadership changes under load. |
| [RabbitMQ](../../../content/notes/RabbitMQ/_RabbitMQ.mdx) | Distinguish a confirmation, an unroutable return and a consumer acknowledgement. | Verify partition behavior, broker recovery and client reconnection across nodes. |
| [FastAPI](../../../content/notes/FastAPI/_FastAPI.mdx) | Reproduce truncated transfers, multipart failures and import recovery. | Re-run complete service projects across processes with a real proxy and upstream. |

## Languages & tools

| Subject | Practice | Still to verify |
| --- | --- | --- |
| [Go](../../../content/notes/Go/_Go.mdx) | Test ownership, cancellation and race-sensitive dispatch code. | Exercise multiple compiler releases and process boundaries. |
| [Python](../../../content/notes/Python/_Python.mdx) | Reproduce parser, packaging, runtime and workspace failures. | Compare supported interpreters and package releases in additional environments. |
| [Web Scraping](../../../content/notes/Web%20Scraping/_Web%20Scraping.mdx) | Reject incomplete or changed local catalogues and preserve the published file. | Test a versioned authorized feed with parallel publishers and filesystem interruption. |
| [Pydantic](../../../content/notes/Pydantic/_Pydantic.mdx) | Trace validation reports, nested settings and byte-level replays. | Check wider input families and every version-sensitive serialization mode. |
| [SQLAlchemy](../../../content/notes/SQLAlchemy/_SQLAlchemy.mdx) | Compare transaction control, locking and repeated imports. | Exercise async drivers, complete migration histories and external effects. |
| [Rust](../../../content/notes/Rust/_Rust.mdx) | Test reservation invariants, ownership and RustJX rendering. | Verify static export, concurrent persistence and additional target platforms. |

## Data science & AI

| Subject | Practice | Still to verify |
| --- | --- | --- |
| [pandas](../../../content/notes/pandas/_pandas.mdx) | Demonstrate a balanced total hiding wrong accounts and a reversed ranking. | Run larger datasets and compare alternate storage backends. |
| [Data Analysis](../../../content/notes/Data%20Analysis/_Data%20Analysis.mdx) | Explain missing denominators, repeated rows and rolling windows. | Verify survey weights, incomplete cohorts and source-system reconciliation. |
| [Data Science](../../../content/notes/Data%20Science/_Data%20Science.mdx) | Trace randomization, confounding and resampling decisions. | Check cluster uncertainty, statistical power and field validity. |
| [Machine Learning](../../../content/notes/Machine%20Learning/_Machine%20Learning.mdx) | Compare preprocessing, evaluation and monitoring behavior. | Verify deployed drift alerts, feedback delays and independent field outcomes. |
| [AI Fundamentals](../../../content/notes/AI%20Fundamentals/_AI%20Fundamentals.mdx) | Work through counterexamples in control, loss, embeddings and evaluation. | Audit the remaining primary source branches, including inaccessible course material. |
| [AI SDK](../../../content/notes/AI%20SDK/_AI%20SDK.mdx) | Test prompt ownership, truncated responses and budget enforcement. | Repeat against supported providers and deployed stream adapters. |
| [LangChain](../../../content/notes/LangChain/_LangChain.mdx) | Diagnose mismatched calls, memory scope and unsupported citations. | Check real providers and compare approximate retrieval with an exact authorized baseline. |
| [LangGraph](../../../content/notes/LangGraph/_LangGraph.mdx) | Exercise reducer behavior, thread isolation and resumed decisions. | Test durable checkpoint migrations and cross-process recovery. |

## Architecture & systems

| Subject | Practice | Still to verify |
| --- | --- | --- |
| [Project Architectures](../../../content/notes/Project%20Architectures/_Project%20Architectures.mdx) | Compare service and module boundaries under a changed requirement. | Rehearse staged migration, independent deployment and rollback with older clients. |
| [System Design](../../../content/notes/System%20Design/_System%20Design.mdx) | Reproduce transaction races and explain recovery tradeoffs. | Check multi-region failure, real provider behavior and deployment-specific limits. |
| [Scaling Saffron](../../../content/notes/Scaling%20Saffron/_Scaling%20Saffron.mdx) | Send a retry through a second instance and follow ownership. | Verify sustained load and recovery through an actual deployment. |
| [OpenTelemetry](../../../content/notes/OpenTelemetry/_OpenTelemetry.mdx) | Correlate requests and downstream work across instrumentation boundaries. | Exercise collector outages and sampling in a real telemetry pipeline. |
| [Sentry](../../../content/notes/Sentry/_Sentry.mdx) | Reconcile an observed failure with its diagnostic context. | Verify transport, release mapping and source maps with a disposable hosted project. |
