# Review an enrichment batch

## Can the reader learn without opening a single exercise?

Apply the [practice-hidden reading test](../TEACHING.md#read-the-chapter-with-the-practice-hidden) to every concept and how-to. Record missing explanations separately from missing practice. For example, a middleware chapter should explain why the outer function resumes last, why that depends on the contract of the next function, and why a response object can exist while the client still has no bytes. A passing server test alone leaves those questions open.

Use these as rejection tests. Apply the same questions to the subject in front of you. The examples are prompts for investigation, never a substitute for checking current primary sources.

## Could a whole branch disappear?

Hide the vault sidebar. Pick a nested official reference section, a troubleshooting case and an end-to-end task. Locate each in the coverage table. Then check every sibling under those parents. If a parent was summarized as one row, expand it and repeat across the inventory.

- **Node Backend.** A reader has built one HTTP service. Where can they learn to diagnose slow requests, isolate CPU work, manage resource limits, handle disconnects and deploy safely? Reconcile the map’s “Not covered yet” list with the official tree. Follow overlapping material into other subjects and check the Node-specific application locally.
- **Kafka.** A reader can send an order and replay it. Where do they learn to choose producer settings, investigate a stalled group, compare retention and compaction, reason about replication and failover, secure access, monitor a cluster and plan an upgrade? Check separate client, administration, Connect and Streams references. A workshop, release summary and interview set alone leave the wider topic open.
- **Beyond software APIs.** For a statistics lesson, ask the learner to choose a denominator, recalculate after missing observations and defend which population the result describes. A formula and a library call leave those decisions untested.

## Could a learner reproduce and transfer the example?

For middleware, start in an empty directory. Can the learner construct the context, run the stack, issue a request and observe the handler count, status and log order? A fragment using undefined helpers fails this check. Ask for separate tasks such as these.

1. Add an account check. Provide allowed and denied requests. Ask the learner to verify which requests reach the handler and which leave an audit record.
2. Give a faulty stack and a trace where the logged status disagrees with the response. Ask the learner to isolate the mistake, correct it and add a regression test covering both success and failure.

Check that the lesson teaches the relevant control flow before either task. If it compares frameworks, verify each contract separately against its own sources. Look for contradictory tables and prose. Rerun the current example even when an older verification block exists.

## Could a reader enter halfway through?

Open the debugging exercise first. Follow the first unfamiliar operation to its exact heading. Read only the preview, then the section. Can the reader predict a changed input, explain why and return to the exercise without searching? Repeat from the worked answer and an interview explanation. Reject links to broad maps, explanations that assume the original term, and previews that disclose the solution.

## What evidence would change the verdict?

Record the failing input, missing source branch or broken teaching path in the corresponding row. After repair, rerun the check and record where the reader can verify the result. For a passing row, remove its exercise mentally. If the same evidence would still pass, the review missed the practice requirement.

## Follow one operation through an application

Use this as a worked example of the depth expected for a single operation. Verify the contracts against the current official documentation for the versions taught. Derive an equally specific set of decisions for other subjects.

### Sending a POST with fetch

- **Start with bytes.** A reader enters two tickets. Follow the click through a form, URL, method, headers, encoded body, server parser, validation, stored record and screen. Show both sides running locally. Inspect the actual exchange. Change the content type, send a missing field and return an empty success response. Explain each result.
- **Change the product.** Submit a JSON reservation, upload a receipt with multipart form data, send a URL-encoded form and run a read-only search with a complex body. Explain what the browser supplies, which bytes arrive, what can be replayed and why the same method has different business consequences. Compare a native form, a JavaScript client and a server-side call under the same requirement.
- **Change the boundary.** Move from same-origin to a separate service. Trace preflight, credential policy, authorization, validation, redirects and secret ownership. Compare a browser report with server observations. Keep privileged credentials on the server.
- **Break the response.** Distinguish transport rejection, HTTP errors, invalid JSON, an empty body, a consumed stream and cancellation after headers. Show a slow reader, partial output and cleanup. Provide decision-specific UI states and tests.
- **Lose the acknowledgement.** Reproduce double submit, concurrent tabs and a disconnect after commit. Count attempts and durable writes separately. Compare safe retries, reconciliation and a refusal to replay. Demonstrate key scoping, payload mismatch, expiry and recovery using disposable data.

### Follow that request through Next.js

Start with a concrete journey such as opening a linked product, reading stock, reserving one, and returning to the list. Implement and compare the relevant paths through a Server Component, client interaction, Route Handler and Server Action. Show where each runs, which network hops occur, and how the decision changes for an external client. Use the installed router, version, runtime and configuration explicitly.

Trace data retrieval, parallel versus dependent reads, streaming with loading boundaries, navigation and prefetch. Show what appears first and what happens when one dependency stalls or fails. Separate request deduplication, persistent data, rendered output, browser HTTP caching and client navigation state where applicable. For each identify the owner, key, lifetime, invalidation mechanism and observable evidence. Test a cold load, warm navigation, back/forward, mutation, another viewer and a fresh session. Compare refresh with targeted invalidation. Include personalized data, stale reads after success, a deployment constraint, error recovery and a production build check. Tie together the visible UI, request log and stored rows.

A single successful snippet plus links to caching and streaming fails. The reader must see them interact. Verify each meaningful combination, record unsupported or untested paths, and use the same approach for other subjects without forcing web-specific examples into them.
