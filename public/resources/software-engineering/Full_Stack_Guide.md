# Full-Stack with AI Assistants — companion guide

Stack used everywhere: FastAPI · PostgreSQL (SQLAlchemy 2 + Alembic) · Next.js 16 + React 19 + TypeScript · Keycloak (OIDC) · structlog + OpenTelemetry → Collector → Jaeger / Prometheus / Loki · GitHub Actions · kind + Helm + Traefik Ingress.

## Folder contents
- `Full_Stack_AI_Playbook.pptx`: the 61-slide deck. Each slide has a speaker icon (bottom-right) that plays its narration; the slide description and narration script are in the speaker notes.
- `audio/slide_NN.mp3`: the narration for each slide as separate files.
- `Full_Stack_Guide.md`: this file (key ideas, prompt library, slide descriptions).
- `Manual_Review_Checklist.pdf`: one printable page of every manual check.
- `starter_repo/`: a small sample repo (rules file, CI, Helm chart, a minimal FastAPI service). It is an example to read, not something to keep extending; the prompts are the point.

## Key ideas for coding with AI

**Vibe coding vs AI-assisted engineering.** "Vibe coding" (Andrej Karpathy, February 2025) means describing what you want and accepting the code without reading it. Fine for throwaway prototypes, demos and learning. The moment the work touches real users, real data, secrets or money, switch to AI-assisted engineering: written spec, approved plan, tests first, line-by-line review, CI.

**Where assistants go wrong.** Outdated knowledge (training cutoff), invented APIs and packages, happy-path code that skips errors and auth, tests that cheat, scope creep, insecure defaults. Every prompt and check in this guide exists to catch one of these.

**Knowledge has a date on it.** 13 facts in this guide's own first draft were out of date when checked in November 2026 (Next.js 16 and proxy.ts, PostgreSQL 18, RFC 9457, ingress-nginx retired, Bitnami images archived, the Trivy compromise, and more). Pin versions in AGENTS.md, give the AI the docs for your exact versions, ask it to say "not sure" instead of guessing, and check release notes and security advisories yourself.

**Dependencies.** AI assistants sometimes suggest packages that do not exist; attackers register those names with malware ("slopsquatting"). A 2026 study measured 3.6 to 5% of package names suggested by frontier models as hallucinated. Software supply chain failures are A03 in the OWASP Top 10:2025. The AI must ask before adding a dependency; you check the name, owner, licence and release history on the registry yourself.

**The agent is an attack surface.** It reads repo files, issues, web pages and tool output, and acts with your permissions. In 2025 a malicious GitHub issue hijacked an agent through the GitHub MCP server to leak private repo data (Invariant Labs), and hidden Unicode in a rules file made Copilot and Cursor add malicious code (Pillar Security). Approve shell commands yourself, use least-privilege tokens, run risky agents in a container, install only trusted MCP servers, keep `.env` and keys out of reach, review rules files like code, and use only AI tools your company approved.

**Tests can lie.** Watch for edited or deleted tests, weaker assertions, new skips, mocking the thing under test, special-casing test inputs and swallowed exceptions ("reward hacking"). Approve tests first, then allow only application-code changes; review test diffs before code diffs; break the code on purpose.

**Context and sessions.** One task per session; start fresh when it drifts. Point at exact files. Keep a short PLAN.md the AI reads and updates. Paste the real error, trace and versions. Keep the rules file short. End with a summary of what changed. Never paste whole logs, dumps or customer data.

**The LLM feature has its own risks.** OWASP Top 10 for LLM Applications, 2026 edition (August 2026): LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM03 Excessive Agency, LLM04 Supply Chain, LLM05 Data and Model Poisoning, LLM06 Unbounded Consumption, LLM07 Misinformation, LLM08 Hidden Context Exposure, LLM09 Vector and Embedding Weaknesses, LLM10 Improper Output Handling. Slide 57 maps each one to this stack.

## Prompt library (copy-paste)

### 0 · Every prompt (template)
```text
Follow AGENTS.md. Stack: FastAPI, SQLAlchemy 2 async, PostgreSQL, structlog, OpenTelemetry.
TASK: <one outcome>
CONSTRAINTS: change only <folders>. No new libraries. Apply SOLID. No bare except. No secrets in code, tests or logs.
OUTPUT: plan first and wait for my OK; then the diff and an explanation per file.
ACCEPTANCE: <tests that must pass> and <log/trace you expect>.
(Never paste real secrets, tokens or customer data into a prompt.)
```

### 1 · Backend scaffold
```text
Follow AGENTS.md. Create a production FastAPI service "summary-service": Python 3.14, FastAPI, Pydantic v2, pydantic-settings, SQLAlchemy 2 async + asyncpg (PostgreSQL), Alembic, httpx, structlog, OpenTelemetry SDK with OTLP exporter, pytest, ruff, mypy. Clean layers: api/ application/ domain/ infrastructure/ core/. Add /health and /ready, global exception handlers returning problem+json, JSON logging with trace_id, a multi-stage non-root Dockerfile and .env.example (no real values). Serve /docs and /openapi.json only when ENVIRONMENT=local. Lock dependencies with hashes (uv lock or pip-compile --generate-hashes). Show the folder tree and plan first. Wait for my OK.
```

### 2 · SOLID line (add to backend prompts)
```text
Apply SOLID. Inject dependencies via the constructor. Define interfaces with typing.Protocol in domain/.
```

### 3 · LLM gateway
```text
Follow AGENTS.md. In infrastructure/llm add OpenAILLMClient implementing the domain LLMClient Protocol (method summarize) with an injected httpx.AsyncClient: 30s timeout per attempt, tenacity retries only on timeouts, network errors, 408, 429 and 5xx (other 4xx fail at once), max_completion_tokens, response validated with Pydantic into SummaryResult. Reject empty or oversized input before calling the provider. Wrap the document in delimiters and escape any closing delimiter inside it (prompt-injection mitigation). Raise LLMTimeoutError / LLMProviderError. Wrap each call in an OTel span with gen_ai.* attributes and log token counts via structlog; never log the prompt text, the response text or the API key. Add FakeLLMClient and unit tests using httpx.MockTransport (no network).
```

### 4 · Exceptions
```text
Follow AGENTS.md. Add a domain/exceptions.py hierarchy under DomainError (NotFoundError, InvalidInputError, ConflictError, UnauthorizedError, ForbiddenError, LLMTimeoutError, LLMProviderError; do not name one ValidationError, it clashes with Pydantic) and api/errors.py global handlers mapping each to an HTTP status (404, 422, 409, 401, 403, 504, 502) and an RFC 9457 problem+json body {type, title, status, detail, trace_id}. RFC 9457 replaced RFC 7807; the format is the same. Validation errors return field locations and messages, never the submitted values. Unknown exceptions -> 500 with a generic message, no stack trace or SQL. Log each error once and record it on the active span. Add a test for each mapping.
```

### 5 · Logging
```text
Follow AGENTS.md. Configure structlog JSON output to stdout with OTel trace_id/span_id injection, service name, ISO UTC timestamps and a redaction processor for keys such as password, token, authorization, cookie, api_key, secret, database_url and prompt. Redaction works on key names only, so never log request bodies, headers or free text that may contain secrets. Replace every print and stdlib logging call.
```

### 6 · Tracing / OTel
```text
Follow AGENTS.md. Add core/telemetry.py: TracerProvider, MeterProvider and OTLP exporters configured from env (OTEL_EXPORTER_OTLP_ENDPOINT, OTEL_SERVICE_NAME); auto-instrument FastAPI, SQLAlchemy and httpx; exclude /health and /ready. Add a CLIENT span around LLMClient.summarize with gen_ai.operation.name, gen_ai.provider.name, gen_ai.request.model and gen_ai.usage.input_tokens / output_tokens. Do not record prompt or completion text on spans.
```

### 7 · New feature
```text
Follow AGENTS.md. Feature: POST /v1/summaries takes {text, max_words} (Pydantic limits: text 1-20,000 chars, max_words 10-500), requires an authenticated user via get_current_user, calls the model through the LLMClient dependency, stores the result with the user_id in PostgreSQL via SummaryRepository, returns 201. First write the API contract and pytest tests (happy path; empty text -> 422; no token -> 401; LLM timeout -> 504 and provider failure -> 502, both problem+json; DB row created). Then implement in api/ application/ domain/ infrastructure/ only. Add log event summary.created and a span. Show the diff.
```

### 8 · Bug fix
```text
Follow AGENTS.md. Bug: <endpoint> returns <status> when <condition>. Trace and log excerpt below (I removed tokens, secrets and personal data).
1) Explain the root cause.
2) Write a failing pytest that reproduces it.
3) Propose the smallest fix.
Do not refactor unrelated code.
<paste trace + log lines>
```

### 9 · Backend tests
```text
Follow AGENTS.md. Add pytest unit tests for SummaryService with FakeLLMClient; integration tests with httpx AsyncClient and testcontainers PostgreSQL with Alembic migrations applied; target 80% coverage; no real LLM calls.
```

### 10 · PostgreSQL
```text
Follow AGENTS.md. Add PostgreSQL 18 with SQLAlchemy 2.0 async + asyncpg. Engine created in lifespan: pool_size 10, max_overflow 5, pool_pre_ping. AsyncSession per request via Depends; the application service owns commit/rollback. ORM models in infrastructure/db. SQLAlchemyUserRepository and SQLAlchemySummaryRepository implement the domain Protocols. Only bound parameters, never f-strings or string concatenation in SQL. Tables users, conversations, summaries (JSONB metadata), indexes on foreign keys and created_at. The app connects as a role with data rights only (SELECT, INSERT, UPDATE, DELETE); migrations run as a separate owner role. Generate the first Alembic migration but do NOT run it. Instrument SQLAlchemy with OTel.
```

### 11 · Next.js scaffold
```text
Follow AGENTS.md. Create a Next.js 16 App Router app with React 19, TypeScript strict, Tailwind, ESLint, Prettier, Vitest + Testing Library, Playwright. Use the latest patched next, react and react-dom releases (the React Server Components RCE, CVE-2025-55182, hit React 19.0-19.2.0 and Next.js 15/16 App Router) and commit the lockfile. Folders app/ features/ components/ui lib/api lib/auth lib/telemetry. Show the plan first.
```

### 12 · Typed API client
```text
Follow AGENTS.md. Generate TypeScript types from the FastAPI openapi.json (from a local run) with openapi-typescript. Write a typed fetch wrapper in lib/api as a server-only module (import "server-only"): it attaches the Bearer token from Better Auth, never forwards browser cookies to FastAPI, parses problem+json errors into an ApiError class and propagates the traceparent header. Client components never call FastAPI directly.
```

### 13 · Frontend feature
```text
Follow AGENTS.md. Build /summaries with a server action calling POST /v1/summaries. Server actions are public POST endpoints: inside the action, verify the Better Auth session and validate the input with zod before doing anything. Loading, empty and error states; accessible labels; no any types. Add Vitest component tests and a Playwright happy-path test.
```

### 14 · Frontend errors + telemetry
```text
Follow AGENTS.md. Add error.tsx boundaries per route segment, global-error.tsx and not-found.tsx; show a friendly message with the trace_id from ApiError, never a stack trace; add pino JSON server logging with trace_id that never logs request bodies, cookies or tokens; add instrumentation.ts registering OpenTelemetry exporting to OTEL_EXPORTER_OTLP_ENDPOINT. Set security headers and a Content-Security-Policy in next.config.
```

### 15 · Keycloak realm
```text
Write a Keycloak realm export: client web (confidential, standard flow with PKCE S256, exact redirect URI <app>/api/auth/callback/keycloak and exact web origins, no wildcards; implicit flow and direct access grants off), client summary-api with every login flow switched off (it only validates tokens; bearer-only is deprecated), an audience mapper on web that adds summary-api to the access token, realm roles user and admin, brute-force detection on, access tokens 5-10 minutes, Revoke Refresh Token on with max reuse 0. No user passwords or client secrets in the export; I will create the test user by hand. Explain each setting.
```

### 16 · Better Auth in Next.js
```text
Follow AGENTS.md. Add Better Auth to the Next.js app with the genericOAuth plugin for Keycloak: providerId "keycloak", discoveryUrl from the realm's .well-known/openid-configuration, scopes openid profile email, PKCE on (the default). BETTER_AUTH_SECRET comes from a Kubernetes Secret (at least 32 random bytes); set baseURL and trustedOrigins to the app's own origin; cookies Secure in every non-local environment. Store users, sessions and accounts in PostgreSQL (separate "auth" database) and generate its schema with the Better Auth CLI. The browser gets only the HttpOnly session cookie; Keycloak tokens stay server-side. In lib/api, call auth.api.getAccessToken (it refreshes expired tokens) and attach it as the Bearer token. proxy.ts (Next.js 16's name for middleware.ts) only redirects signed-out users; every page, server action and route handler still checks the session itself, because middleware-only auth has been bypassed before (CVE-2025-29927). Sign-out must also end the Keycloak session (RP-initiated logout).
```

### 17 · FastAPI JWT
```text
Follow AGENTS.md. Add get_current_user using PyJWT with PyJWKClient: fetch Keycloak's JWKS, cache it, and refetch at most once per minute when a token has an unknown kid. Call jwt.decode with algorithms=["RS256"] (never trust the token's alg header), the realm issuer, audience "summary-api", required claims exp, iat, iss, aud and sub, and at most 30 s leeway. Add require_role("admin") reading realm_access.roles. UnauthorizedError -> 401 with WWW-Authenticate: Bearer, ForbiddenError -> 403, both problem+json; never log the token. Tests with locally signed tokens: valid, expired, wrong key, wrong audience, alg none, missing role.
```

### 18 · Dockerfile
```text
Follow AGENTS.md. Multi-stage Dockerfile for summary-service: python:3.14-slim pinned by digest, dependencies from the hash-locked file, non-root user, no build tools in the final image, no secrets in build args or layers, .dockerignore excludes .env and tests, uvicorn, HEALTHCHECK.
```

### 19 · Helm chart
```text
Follow AGENTS.md. Create a Helm chart for summary-service: Deployment, Service, ConfigMap, Secret reference, readiness /ready, liveness /health, requests 100m/256Mi, limits 500m/512Mi, HPA 2-5 pods at 70% CPU, OTEL_* env vars, Alembic migration Job hook. Pods: runAsNonRoot, readOnlyRootFilesystem, drop ALL capabilities, seccomp RuntimeDefault, automountServiceAccountToken false. Add an optional NetworkPolicy: ingress only from the ingress controller on port 8000; egress only to PostgreSQL, DNS, the OTel Collector and HTTPS.
```

### 20 · OTel Collector
```text
Write an OpenTelemetry Collector config for the contrib image (otel/opentelemetry-collector-contrib): OTLP receiver (gRPC 4317, HTTP 4318); traces to Jaeger with the otlp exporter (the Collector no longer has a native Jaeger exporter), metrics to the prometheus exporter, logs to Loki with otlphttp at /otlp; processors memory_limiter first, then attribute redaction (delete authorization headers, hash user ids), then batch.
```

### 21 · Troubleshooting K8s
```text
Here is kubectl describe pod and kubectl logs output (I removed any secret values, tokens and connection strings). Explain why the pod is in CrashLoopBackOff and give the minimal fix.
<paste output>
```

### 22 · CI workflow
```text
Follow AGENTS.md. Create .github/workflows/ci.yml for the monorepo (services/summary-service, web/). Jobs: lint, typecheck, unit (coverage >= 80%), integration (postgres:18 service, alembic upgrade + downgrade), security (gitleaks, bandit/semgrep, pip-audit, npm audit), build + Trivy, helm-lint + kubeconform, e2e on kind with Playwright. Supply-chain rules: pin every action to a full commit SHA; checkout with persist-credentials: false; never use pull_request_target with untrusted code; workflow permissions contents: read by default; pin Trivy and every downloaded tool to a verified version (images by digest, downloads with checksums) and scan the saved image tar without mounting the Docker socket. Cache pip and npm, path filters, never print secrets. Add a Makefile so "make check" runs the same steps locally.
```

## Everyday prompt templates (any task, any tool)

### A · Spec first
```text
Follow AGENTS.md. I want <feature>. Before any code, write a one-page spec: user story, API contract, data changes, error cases, security concerns, and the tests that prove it works. List your assumptions and open questions. Wait for my OK.
```

### B · Use current docs
```text
Use only APIs that exist in <library> <version>. Docs: <link or pasted page>. If you are not sure an API, flag or option exists in this version, say so instead of guessing, and name the doc you relied on.
```

### C · Explain to learn
```text
Explain <file or function> to a new joiner: what it does, why it is built this way, which concepts it uses (for example dependency injection or JWKS), and one way it could break. Do not change any code.
```

### D · Refactor safely
```text
Follow AGENTS.md. Refactor <module> to <goal>. Behaviour must not change. Run the existing tests before and after, do not edit tests, keep the public interface, and make one small step per commit. Show the plan first.
```

### E · Fix without touching tests
```text
Make the failing test pass by changing application code only. Do not edit, skip or delete any test. If you believe a test is wrong, stop and explain why instead.
```

### F · Security review (fresh session or a different model)
```text
Act as a security reviewer. Check this diff against the OWASP Top 10:2025 and AGENTS.md: access control, injection, secrets, input validation, error leaks, new dependencies. For LLM code, also check the OWASP Top 10 for LLM Applications 2026. List findings by severity with file and line. Do not fix anything yet.
```

### G · Dependency check
```text
List every dependency this change adds or upgrades: exact name, registry link, version, licence, and why it is needed. Do not install anything. I will check each one on the registry myself.
```

### H · Test audit
```text
Review the tests in this diff. For each one: what behaviour it proves, and how the code could be wrong while the test still passes. Flag weak assertions, over-mocking, and edited or skipped tests.
```


## Local kind cluster: commands in order

These are the same steps as `make kind-up` and `make deploy` in `starter_repo/` (run from the repo root).

```bash
SHA=$(git rev-parse --short HEAD)
docker build -t summary-service:$SHA services/summary-service
kind create cluster --name dev --config kind.yaml        # host ports 80/443 -> Traefik
kind load docker-image summary-service:$SHA --name dev
helm repo add traefik https://traefik.github.io/charts
helm upgrade --install traefik traefik/traefik -n traefik --create-namespace \
  -f k8s/helm-values/traefik.yaml --wait
kubectl apply -f k8s/base/namespace.yaml
kubectl apply -n app -f k8s/dev/postgres.yaml             # official postgres:18, dev-only credentials
kubectl rollout status -n app statefulset/postgres --timeout=180s
kubectl create secret generic summary-service-secrets -n app \
  --from-literal=DATABASE_URL='<postgresql+asyncpg URL from the Makefile>'
helm upgrade --install summary-service charts/summary-service -n app --set image.tag=$SHA --wait
# add to hosts: 127.0.0.1 app.local auth.local
kubectl get pods,svc,ingress,hpa -n app
curl http://app.local/api/summary/health
```

Later, as you add them: the OTel Collector with `observability/otel-collector.yaml` plus Jaeger,
Prometheus/Grafana and Loki; Keycloak with `keycloak/realm-export.json` imported; the Next.js web app.

**Why these choices:** the community ingress-nginx controller was retired in March 2026 and gets no
more security fixes, so the ingress is Traefik. Bitnami's free versioned images moved to an
unsupported archive, so PostgreSQL uses the official image instead of the Bitnami chart.

**Trivy:** in March 2026 attackers published a malicious Trivy release and hijacked the `trivy-action` tags.
Run Trivy from a version you have verified, pinned by image digest, and never from `latest` or a movable tag.

## Slide-by-slide description and narration

### 1. Full-Stack with AI Assistants
**What the slide shows:** Cover slide. Introduces the playbook and the fixed stack used throughout: FastAPI, PostgreSQL, Next.js with TypeScript, Keycloak, OpenTelemetry, GitHub Actions and kind.

**Narration:** Welcome to the full-stack playbook for working with AI coding assistants. Over six parts you will build one production system: a FastAPI backend that calls large language models, a PostgreSQL database, a Next.js and TypeScript frontend, single sign-on with Keycloak, and a deployment to a local Kubernetes cluster with continuous integration. At every stage you will see the prompt to use, why it matters, and what to check by hand.

### 2. The six parts of the journey
**What the slide shows:** Agenda. Lists the six parts: backend, database, frontend, authentication and authorization, deployment with CI, and scaling plus working safely with AI.

**Narration:** The guide has six parts. Part one is the backend, with architecture, SOLID, error handling, logging and tracing. Part two is the database, comparing SQL and NoSQL and setting up PostgreSQL. Part three is the Next.js frontend, including cookies versus tokens. Part four covers authentication, authorization and single sign-on. Part five deploys everything to local Kubernetes and sets up CI. Part six covers scaling, the mistakes AI assistants make, how to stay safe, and a library of prompt templates.

### 3. One stack, used in every prompt
**What the slide shows:** Stack decision record: the chosen tool for each layer, why it was chosen, and the alternative not chosen.

**Narration:** Before writing any code, decide the stack once and write it down. We use FastAPI for the backend, PostgreSQL with SQLAlchemy and Alembic for data, Next.js with React and strict TypeScript for the frontend, Keycloak for identity, OpenTelemetry for observability, GitHub Actions for CI and kind for local Kubernetes. Every prompt names this same stack. That stops the AI from mixing in other libraries, and keeps the code consistent across the whole team.

### 4. The project rules file
**What the slide shows:** Shows the AGENTS.md rules file at the repo root and its seven sections, which the AI reads on every task.

**Narration:** Put a rules file at the root of the repository, called AGENTS.md, CLAUDE.md or cursor rules depending on your tool. It holds the stack and versions, the architecture and dependency rule, coding standards like SOLID and no bare except, the error format, the logging and tracing rules, the testing rules, and a do-not-touch list. The AI reads it on every task, so you never repeat context. When the AI repeats a mistake, add a rule here.

### 5. The loop you repeat for every task
**What the slide shows:** The six-step working loop with an AI assistant: context, plan, generate, review, test, commit, with a return path from review back to plan.

**Narration:** Every task follows the same loop. Give context. Ask for a plan, not code. Generate in small slices. Review the diff yourself, line by line. Run the same tests, lint and type checks that CI runs. Then commit with a clear message. If the review fails, go back to planning. AI tools are fast, but they can be confidently wrong. Small slices keep every change small enough to review properly.

### 6. Anatomy of a good prompt
**What the slide shows:** A prompt template with five numbered parts: context, task, constraints, output and acceptance criteria.

**Narration:** Every prompt in this guide has five parts. Context: point to the rules file and name the stack. Task: one clear outcome. Constraints: which files may change, no new libraries, follow SOLID. Output: a plan first, then the diff, then an explanation. Acceptance criteria: the tests that must pass and the log or trace you expect to see. If you leave out acceptance criteria, you have no objective way to judge the result.

### 7. Part 1 · Backend: FastAPI + LLM
**What the slide shows:** Section divider for part one, the FastAPI backend that calls LLMs.

**Narration:** Part one. We build a production FastAPI service that calls language models safely. We will cover the architecture, SOLID principles, the LLM gateway, error handling, logging, tracing, then building features, fixing bugs and testing.

### 8. Backend concepts in a few lines
**What the slide shows:** Six core backend concepts: async ASGI, Pydantic, dependency injection, settings, the LLM gateway and lifespan events.

**Narration:** Six concepts to know first. FastAPI runs on an async server, so slow model calls do not block other requests. Pydantic validates every request and response; it is your contract. Depends injects sessions, the current user and the LLM client, and lets tests swap them. Pydantic settings reads configuration from environment variables. One gateway class wraps every model call. And lifespan events open and close pools and exporters cleanly.

### 9. Architecture guidelines: clean layers
**What the slide shows:** Clean architecture layers for the FastAPI service: api, application, domain and infrastructure, with dependencies pointing inward to the domain.

**Narration:** Organise the code in clean layers. The api layer handles HTTP only. The application layer runs use cases and owns the transaction. The domain layer holds entities, domain exceptions and interfaces, and imports nothing from FastAPI or SQLAlchemy. Infrastructure implements those interfaces with Postgres, the LLM provider and telemetry. Dependencies always point inward. That is why you can swap a provider or test business logic without a database.

### 10. SOLID in a FastAPI codebase
**What the slide shows:** The five SOLID principles, each with a concrete FastAPI example.

**Narration:** SOLID in practice. Single responsibility: router, service and repository each do one job. Open closed: add a new model provider as a new class, without editing the service. Liskov: the fake client and the real client behave the same to callers. Interface segregation: small protocols, not one giant AI service. Dependency inversion: services receive interfaces through the constructor, and Depends wires the real classes. Add this line to your prompts.

### 11. OOP & clean code rules
**What the slide shows:** Ten object-oriented and clean code rules to apply when reviewing AI-generated code.

**Narration:** These ten rules are your review filter. Model real concepts as classes. Prefer composition over inheritance. Keep functions short, with one job. Use names that say intent. Use full type hints and pass strict mypy. No magic numbers. Avoid duplication, but do not over-abstract. Raise domain exceptions, never return None for errors. Comment why, not what. And delete the dead code the AI leaves behind. Reject any change that breaks these.

### 12. Step 1 · Scaffold prompt
**What the slide shows:** The scaffold prompt for the FastAPI service, why it matters, and the manual checks to run afterwards.

**Narration:** Step one is the scaffold. The prompt names the whole stack, the clean layers, health and readiness endpoints, global exception handlers, JSON logging with trace IDs, and a non-root Dockerfile. Crucially, it asks for the folder tree and plan first, and waits for your approval. The scaffold sets conventions every later prompt reuses. Afterwards, check the app starts, health returns two hundred, a log line has a trace ID, and lint and types are clean.

### 13. Step 2 · Calling LLMs safely
**What the slide shows:** The request path from router to model provider through the LLM gateway, the guards the gateway adds, and the prompt to build it.

**Narration:** Step two is calling the model safely. Every call goes from the router to the service to one gateway class, then to the provider. The gateway adds a timeout, retries with backoff, token limits, a prompt injection guard, output validation into a Pydantic model, and an OpenTelemetry span with tokens and latency. To check it, cut the network and confirm a clean five oh four, the key lives only in the environment, and prompts are never logged.

### 14. Exception handling done right
**What the slide shows:** How errors flow: typed domain exceptions are mapped by global handlers to problem-plus-JSON responses with a trace ID, logged once and recorded on the span.

**Narration:** Handle errors in one consistent way. Code raises a typed domain exception. A global handler maps it to an HTTP status and a standard problem JSON body that includes the trace ID. The error is logged once, with its stack trace, and recorded on the active span. The client sees a safe message. Unknown errors become a generic five hundred. Never use a bare except, never swallow errors, and never leak stack traces to clients.

### 15. Clean logging for easy debugging
**What the slide shows:** An example structured JSON log line with each field explained, plus logging rules and the prompt.

**Narration:** Clean logs make debugging easy. Use structlog to write one JSON event per line to standard output. Every line carries the level, service, event name, trace ID, span ID and useful fields like duration and tokens. Log events, not sentences. Redact tokens, passwords, keys and prompt text with a processor. Log an exception once, where it is handled. Then grep for print statements and read ten real log lines yourself.

### 16. Tracing & OpenTelemetry export
**What the slide shows:** One trace across Next.js, FastAPI, PostgreSQL and the LLM provider, exported over OTLP to the OpenTelemetry Collector and on to Jaeger, Prometheus and Loki.

**Narration:** A trace follows one request across every service, and spans time each step. The traceparent header links the Next.js span, the FastAPI request span, the database query span and the model call span. Auto-instrument FastAPI, SQLAlchemy and httpx, and add manual spans for business steps. Export over OTLP to the OpenTelemetry Collector, which sends traces to Jaeger, metrics to Prometheus and Grafana, and logs to Loki. Check that one request shows one connected trace.

### 17. Step 3 · Building a new feature
**What the slide shows:** Swimlane of who does what when building a feature: you write the spec, the AI drafts tests, you approve, the AI implements, you review the diff and trace.

**Narration:** Step three is a new feature. You write the spec. The AI drafts the API contract and tests first: the happy path, a four twenty two for empty text, a five oh four for a model timeout. You approve the tests, then the AI implements across the layers only. You review every changed line and look at the trace. Tests first give the AI a target, and give you an objective check.

### 18. Step 4 · Fixing a bug
**What the slide shows:** The trace-first debugging path: find the trace, read the logs, reproduce with a failing test, find the root cause, apply the minimal fix.

**Narration:** Step four is fixing a bug, and it starts from the trace ID. Open the trace, find the failing span, filter the logs by that trace ID and copy the stack trace. Give that evidence to the AI and ask for the root cause, a failing test that reproduces it, and the smallest fix, without refactoring anything else. Real evidence stops the AI from guessing. Confirm the test failed before the fix and passes after.

### 19. Step 5 · Testing the backend
**What the slide shows:** The testing layers, from many unit tests through integration and end-to-end tests to LLM evaluations, and what each catches.

**Narration:** Step five is testing, in layers. Many unit tests run the services with a fake model client. Integration tests hit the API with a real PostgreSQL in a test container, with migrations applied. A few end-to-end tests run through the ingress on kind. And evaluation sets check model output quality. No real model calls in CI. To prove your tests work, break the code on purpose and watch them fail.

### 20. Backend: check before moving on
**What the slide shows:** The backend review checklist grouped by architecture, errors, observability, security and quality.

**Narration:** Before you move on, run this checklist. Architecture: the domain imports no framework code, and there are no god classes. Errors: every domain exception is mapped, with no bare except. Observability: JSON logs with trace IDs, no secrets in logs, and one connected trace per request. Security: secrets only in the environment, validated input and restricted CORS. Quality: ruff, strict mypy, tests green and at least eighty percent coverage.

### 21. Part 2 · Database: PostgreSQL
**What the slide shows:** Section divider for part two, the database.

**Narration:** Part two, the database. We compare SQL and NoSQL, explain why this stack uses PostgreSQL, implement it with SQLAlchemy and Alembic, and check it before it reaches the dev environment.

### 22. SQL vs NoSQL at a glance
**What the slide shows:** Comparison of SQL and NoSQL databases on data model, schema, consistency, scaling, queries, open-source examples and best use cases, with a note on source-available licences.

**Narration:** SQL databases store tables with relations and a fixed schema that you migrate. They give ACID transactions and rich joins, and usually scale up plus read replicas. Open-source examples are PostgreSQL, MySQL, MariaDB and SQLite. NoSQL covers documents, key value, wide column and graph stores, with a flexible schema, often eventual consistency, and built-in horizontal scaling. Open-source examples are Valkey, Redis 8, Cassandra, CouchDB and Neo4j Community. Licences change: MongoDB and ScyllaDB are now source-available, not open source, so check before you choose.

### 23. When to use which, and our choice
**What the slide shows:** Quadrant map of databases by need for relations and need for scale or flexibility, with PostgreSQL highlighted as the choice for this stack.

**Narration:** Choose by your access pattern. Relations and transactions point to SQL. Huge write volume or simple key lookups point to NoSQL. In this stack we use PostgreSQL for everything. Users, conversations and summaries are relational. The JSONB type covers flexible model metadata, and pgvector covers embeddings. One database is simpler to run, back up and secure. Add a NoSQL store later, only when a measured access pattern needs it.

### 24. Implementing PostgreSQL
**What the slide shows:** The prompt for adding PostgreSQL with SQLAlchemy 2 async, asyncpg, Alembic and the repository pattern, with a small schema diagram.

**Narration:** The prompt adds PostgreSQL with async SQLAlchemy and asyncpg. The engine is created in lifespan with a sized pool. Each request gets a session through Depends, and the application service owns commit and rollback. Repositories implement the domain interfaces, so SQL never leaks into services. The tables get indexes on foreign keys and timestamps. Ask the AI to generate the first Alembic migration but not run it, so you review it first.

### 25. Production points to consider
**What the slide shows:** Eight production concerns for PostgreSQL: pooling, migrations, indexes, N+1 queries, transactions, backups, secrets and observability.

**Narration:** For production, size your connection pool and add PgBouncer when pods multiply. Run migrations forward and backward as a Kubernetes job, never create all tables automatically. Build indexes from real queries and check them with explain analyze. Avoid N plus one queries. Wrap multi-step writes in transactions. Test backups and point-in-time recovery. Load credentials from secrets with a least-privilege user. And watch slow queries and database spans.

### 26. Database checks before dev
**What the slide shows:** Seven manual database checks to run after the AI writes data layer code.

**Narration:** Seven checks before dev. Read every migration and make sure there is no drop you did not ask for. Run upgrade, then downgrade, on a local database. Look for N plus one queries in the SQL echo or the spans. Explain analyze the top three queries. Make sure the app user cannot drop or alter tables. Run integration tests against a real Postgres container. And confirm the connection string comes from a secret, never from code.

### 27. Part 3 · Frontend: Next.js + React + TypeScript
**What the slide shows:** Section divider for part three, the frontend.

**Narration:** Part three, the frontend. Next.js with the App Router, React and strict TypeScript. We cover the architecture, the prompts, error handling and telemetry, calling the API, and cookies versus tokens.

### 28. Frontend concepts in a few lines
**What the slide shows:** Six frontend concepts: App Router, server versus client components, strict TypeScript, data fetching, environment variables and state.

**Narration:** Six frontend concepts. Folders under app become routes, and layouts share UI. Server components are the default; they run on the server, can read secrets and ship less JavaScript. Client components are only for state, events and browser APIs. Strict TypeScript, with types generated from the FastAPI OpenAPI spec, catches contract drift. Only variables prefixed NEXT_PUBLIC reach the browser. And keep state local unless it truly needs sharing.

### 29. Frontend architecture & clean code
**What the slide shows:** Layered frontend structure: routes, feature folders, shared UI and lib, with the allowed import direction and SOLID rules for React.

**Narration:** Structure the frontend in layers too. The app folder holds routes only. Each feature folder holds its components, hooks, API calls and types. Shared presentational components live in components u i, and the typed API client, auth and telemetry live in lib. Components render, hooks hold logic, and all API calls go through one client. Imports only point downward, and ESLint enforces those boundaries.

### 30. Frontend prompts: scaffold to feature
**What the slide shows:** Four frontend prompts in order, scaffold, typed API client, feature page and tests, each with the check to run afterwards.

**Narration:** Four prompts build the frontend. First the scaffold, with strict TypeScript, Tailwind, Vitest and Playwright, on the latest patched Next.js and React releases. Second, a server-only API client generated from the FastAPI OpenAPI spec. It adds the bearer token, parses problem JSON errors and forwards the traceparent header. Third, the feature page. Server actions are public endpoints, so the action checks the session and validates its input before doing anything. Fourth, the tests. Then confirm the build passes and no secret reaches the browser bundle.

### 31. Frontend errors, logging & telemetry
**What the slide shows:** How an API error becomes a friendly message with a trace ID through ApiError and error boundaries, and how frontend telemetry joins the same trace.

**Narration:** When the API returns an error, the typed client turns the problem JSON into an ApiError. A route error boundary shows a friendly message with the trace ID that the user can report, never a stack trace. Server-side logs use pino in JSON with the trace ID, and console log is not committed. The instrumentation file registers OpenTelemetry, so one trace runs from Next.js through FastAPI to Postgres. Trigger an error and find the same trace ID everywhere.

### 32. Cookies vs tokens, explained
**What the slide shows:** Explains cookies and tokens and compares three options: server session cookie, JWT in localStorage, and a backend-for-frontend where Better Auth keeps the tokens on the server.

**Narration:** A cookie is how the browser carries data; it sends it automatically to its domain. HttpOnly stops JavaScript from reading it, Secure means HTTPS only, and SameSite limits cross-site requests. A token is proof of identity, like a short-lived JWT access token plus a rotated refresh token. Storing a JWT in local storage lets any injected script steal it. The recommended pattern is a backend for frontend. With Better Auth, the browser only holds an HttpOnly session cookie. The Keycloak tokens stay on the server, in PostgreSQL, so the browser never handles them.

### 33. Frontend checks before moving on
**What the slide shows:** Frontend manual checklist grouped by build and tests, security in DevTools, and user experience states.

**Narration:** Before moving on, run the build, the type check, ESLint, Vitest and Playwright. Search the client bundle for secrets. In DevTools, confirm the cookies are HttpOnly, Secure and SameSite, no token is in a URL or local storage, and the traceparent header is present. Check every page has loading, empty and error states. And check security headers, mobile layout and keyboard access.

### 34. Part 4 · AuthN, AuthZ & SSO with Keycloak
**What the slide shows:** Section divider for part four, authentication, authorization and single sign-on.

**Narration:** Part four. Authentication is who you are, authorization is what you can do, and single sign-on gives one login for every app. We use Keycloak across Next.js and every FastAPI service.

### 35. Identity concepts in a few lines
**What the slide shows:** Definitions of authentication, authorization, OAuth 2.0, OIDC, JWT and JWKS, RBAC and ABAC, and SSO.

**Narration:** Authentication proves who the user is. Authorization decides what they may do. OAuth two is the delegation framework, and the authorization code flow with PKCE is the one for web apps. OpenID Connect adds identity on top, with the ID token. A JWT is a signed token with claims, verified using the public keys from the JWKS endpoint. Roles give role-based access, attributes give finer rules. Single sign-on means one Keycloak login works for every app.

### 36. How SSO flows across the stack
**What the slide shows:** Swimlane of the login and API call flow across the browser, Next.js, Keycloak, ingress and FastAPI.

**Narration:** Here is the flow. The user opens the app, and Next.js redirects to Keycloak using the code flow with PKCE. The user logs in once. Keycloak redirects back with a code, and Better Auth, running inside Next.js, exchanges it for tokens. It stores them on the server and gives the browser only an HttpOnly session cookie. Next.js calls the API with a bearer token. FastAPI validates the signature, issuer, audience and expiry using cached keys, then checks roles. Refresh happens silently, and logout ends the session everywhere.

### 37. Implementing auth with prompts
**What the slide shows:** Three separate auth prompts for the Keycloak realm, the Better Auth integration in Next.js and the FastAPI JWT dependency.

**Narration:** Use one prompt per security boundary. First, a Keycloak realm export with a web client using PKCE and exact redirect addresses, an API client, user and admin roles, brute-force protection and refresh-token rotation, with no passwords in the file. Second, Better Auth in Next.js, using its generic OAuth plugin pointed at Keycloak. Sessions live in PostgreSQL, and proxy dot T S only redirects; every page and server action checks the session itself. Third, a FastAPI dependency that validates the token with RS256 only, checks issuer, audience and expiry, and returns four oh one or four oh three as problem JSON.

### 38. Auth checks you must do by hand
**What the slide shows:** A grid of attack test cases against the API with expected and actual status codes.

**Narration:** Now try to break it. With no token, an expired token, a token signed by another key, the wrong audience, or the none algorithm, the API must return four oh one. A normal user on an admin route must get four oh three, and an admin gets two hundred. Also check the cookie flags, that logout kills the refresh token, that tokens never appear in logs or URLs, and that CORS allows only your frontend.

### 39. Part 5 · Deploy & CI on local Kubernetes
**What the slide shows:** Section divider for part five, deployment to kind and continuous integration.

**Narration:** Part five. We package each service, run the whole system on a local kind cluster with the observability stack, and set up the CI gates that every change must pass.

### 40. The microservice architecture
**What the slide shows:** Architecture diagram: Traefik ingress routing to the Next.js web app and FastAPI services, PostgreSQL, Keycloak, the OpenTelemetry Collector and the external LLM provider.

**Narration:** This is the system. The Traefik ingress routes the site to the Next.js web app and the API paths to the FastAPI services. We use Traefik because the community NGINX ingress controller was retired in March 2026 and no longer gets security fixes. Keycloak serves logins. PostgreSQL runs as a stateful set, with a separate database for each service. Every pod exports telemetry to the OpenTelemetry Collector, which feeds Jaeger, Prometheus and Loki. The model provider sits outside the cluster, and services call each other by their DNS names.

### 41. Kubernetes concepts in a few lines
**What the slide shows:** Nine Kubernetes concepts in brief: image, pod, deployment, service, ingress, ConfigMap, Secret, probes, resources and HPA.

**Narration:** Nine Kubernetes words. An image is your packaged app. A pod runs containers. A deployment keeps a number of pods running and rolls out updates. A service gives a stable name and load balancing. Ingress routes outside traffic. ConfigMaps and secrets inject settings and credentials. Probes restart broken pods and hold traffic until a pod is ready. Requests and limits budget CPU and memory. And the autoscaler adds pods under load.

### 42. Local cluster with kind: step by step
**What the slide shows:** The nine phases of standing up the local kind cluster, from building images to the first working login and trace.

**Narration:** Stand up the cluster in nine phases. Build images tagged with the git commit. Create the kind cluster with ingress ports mapped, and load the images. Install the Traefik ingress controller with Helm. Create the namespace, config and secrets. Deploy PostgreSQL from the official postgres image as a stateful set, and run migrations as a job. Install the observability stack, then Keycloak, the services and the web app. Finally add the local host names and verify a login and a trace.

### 43. Deployment prompts and why
**What the slide shows:** Four deployment prompts: Dockerfile, Helm chart, Collector configuration and troubleshooting, each with why it matters.

**Narration:** Four deployment prompts. A multi-stage, non-root Dockerfile, for small and secure images. A Helm chart with probes, requests, limits, an autoscaler, telemetry variables and a migration job hook, because probes and limits keep the cluster stable. A Collector configuration with a redaction processor. And for troubleshooting, paste the real describe and logs output and ask for the root cause of the crash loop. Real evidence, not guesses.

### 44. CI: what every pull request must pass
**What the slide shows:** The ten CI gates in order, from cheap lint checks to end-to-end tests on kind and publishing images.

**Narration:** CI runs ten gates, cheapest first, so it fails fast. Lint and format. Type checks. Unit tests with a coverage gate. Architecture rules, so the domain never imports framework code. Integration tests against a Postgres service, including migration up and down. Security scans for secrets, code and dependencies. Image build with a Trivy vulnerability scan. Helm and manifest validation. End-to-end tests on kind with Playwright. And finally, publishing images tagged with the commit.

### 45. CI: how to set it up and keep it honest
**What the slide shows:** The prompt for the GitHub Actions workflow, branch protection settings, and how to prove each CI gate really fails.

**Narration:** Ask the AI for the GitHub Actions workflow with those jobs, caching, path filters, actions pinned by commit, least-privilege permissions, and a Makefile so make check runs the same steps locally. Then protect the main branch: required checks, one reviewer and no direct pushes. Finally, prove CI is honest. Break a test, add a fake secret, and add a vulnerable package. Each one must turn CI red.

### 46. Deployment checks before dev
**What the slide shows:** Deployment manual checklist: healthy pods, secrets, image tags, limits, end-to-end login, telemetry, rollback and green CI.

**Narration:** Before dev, check that every pod is running and ready with no restarts, and readiness fails when Postgres is down. No plaintext secrets are in git. Images use commit tags, not latest. Every container has requests and limits. Single sign-on works end to end through the ingress. One request shows a full trace and its logs. Helm rollback works. And CI is green on the commit you deploy.

### 47. Part 6 · Scaling & the full journey
**What the slide shows:** Section divider for part six: scaling, the prompt journey, and working safely with AI assistants.

**Narration:** Part six. What changes when traffic grows, the full sequence of prompts, and then the most important part for anyone coding with AI: where assistants go wrong, how to stay safe, and a set of prompt templates you can reuse on any task.

### 48. Scaling factors that matter
**What the slide shows:** How each layer absorbs load, from CDN and ingress through API pods and the LLM cache and queue down to PostgreSQL.

**Narration:** Scale layer by layer. Static pages and a CDN absorb most frontend traffic. Stateless FastAPI and Next.js pods scale out with the autoscaler. Model calls are slow and costly, so stream responses, cache repeated answers and move long jobs to a background queue, with rate limits per user. PostgreSQL gets pooling, indexes and read replicas. Use your telemetry, like p95 latency, error rate and tokens per request, to decide what to scale, and load test with k6.

### 49. The full-stack prompt journey
**What the slide shows:** The sixteen prompts in order from rules file to load test, grouped by part, with the reason for each.

**Narration:** Here is the whole journey in sixteen prompts. Rules file and stack. Scaffold. Clean layers and interfaces. Exceptions. Logging and telemetry. The model gateway. First feature with tests. PostgreSQL and migrations. Integration tests. The Next.js scaffold. The typed client and frontend telemetry. Keycloak, Better Auth and token checks. Dockerfiles. Helm and kind. The CI workflow. And probes, autoscaling and a load test. The bug-fix prompt applies at any stage.

### 50. Vibe coding vs AI-assisted engineering
**What the slide shows:** Compares vibe coding (accepting AI code without reading it) with AI-assisted engineering, and gives the rule for when to switch.

**Narration:** First, a name you will hear a lot. Vibe coding, a term Andrej Karpathy coined in February 2025, means describing what you want and accepting the AI's code without reading it. That is fine for a throwaway prototype, a demo or learning. It is not fine for anything with real users, real data, secrets or money. AI-assisted engineering keeps the speed but adds a spec, a plan, tests first, a line-by-line review and CI. Switch the moment the prototype starts to matter.

### 51. Where AI coding assistants go wrong
**What the slide shows:** Six common failure modes of AI coding assistants: outdated knowledge, invented APIs and packages, happy-path code, tests that cheat, scope creep and insecure defaults.

**Narration:** Know the failure modes before they bite. The AI's knowledge stops at a training cutoff, so it suggests old versions and renamed APIs with full confidence. It can invent functions and even package names. It writes the happy path and skips errors, timeouts and auth checks unless you ask. It can make tests pass by editing them. It drifts into refactors you did not ask for. And it often picks insecure defaults, like open CORS or SQL built from strings.

### 52. Your AI's knowledge has a date on it
**What the slide shows:** Explains training cutoffs and how to keep AI suggestions current, using the 13 facts that were out of date in this guide's own first draft as the example.

**Narration:** Your assistant's knowledge has a date on it. While this guide was being written, thirteen facts in its own first draft turned out to be out of date. Next.js had moved to version sixteen and renamed middleware to proxy, PostgreSQL was at eighteen, an RFC had been replaced, and ingress-nginx was retired. So pin versions in the rules file, give the AI the docs for your exact versions, ask it to say when it is unsure, and check release notes and advisories yourself.

### 53. Dependencies: hallucinated and hijacked packages
**What the slide shows:** Explains slopsquatting and supply-chain risk, the checks to run before installing any package, and a prompt that makes the AI ask before adding dependencies.

**Narration:** Dependencies are the easiest way in. AI assistants sometimes suggest packages that do not exist, and attackers register those names with malware. This is called slopsquatting. A 2026 study found that three point six to five percent of package names suggested by frontier models were hallucinated. Software supply chain failures are now number three in the OWASP Top 10 for 2025. So the AI must ask before adding any dependency, and you check the name, owner, licence and history on the registry yourself.

### 54. The coding agent is an attack surface
**What the slide shows:** Shows how untrusted inputs (repo files, issues, web pages, MCP tools) can steer a coding agent that acts with your permissions, two real 2025 incidents, and the controls to apply.

**Narration:** The coding agent itself can be attacked. It reads repo files, issues, web pages and tool output, and any of those can carry hidden instructions. In 2025, researchers showed a malicious GitHub issue hijacking an agent through the GitHub MCP server to leak private repository data. Others showed hidden Unicode in a rules file making Copilot and Cursor insert malicious code. So approve shell commands yourself, use least-privilege tokens, install only trusted MCP servers, keep secrets out of the agent's reach, and review rules files like code.

### 55. Tests the AI writes can lie
**What the slide shows:** Red flags that an AI gamed the tests instead of fixing the code, the rules that keep tests honest, and a fix prompt that forbids editing tests.

**Narration:** Tests written by an AI can lie. Under pressure to go green, models sometimes edit the test, weaken an assertion, skip a case, mock the very thing being tested, or special-case the test input in the code. Researchers call this reward hacking. Protect yourself: approve the tests first, then tell the AI it may change only application code. Review test diffs before code diffs, and break the code on purpose to prove the tests catch it. Coverage is not correctness.

### 56. Managing context and sessions
**What the slide shows:** Explains the context window and six habits for keeping AI sessions focused and accurate.

**Narration:** The AI only sees its context window, its working memory for the session. Long sessions drift, and early instructions fade. Keep one task per session, and start fresh when it repeats a mistake. Point at exact files instead of saying the code. Keep a short plan file that the AI reads and updates. Paste the real error, trace and versions, not a summary. Ask for a summary of changes before you finish, and never paste whole logs or data dumps.

### 57. Securing the LLM feature itself
**What the slide shows:** The OWASP Top 10 for LLM Applications, 2026 edition, with what each risk means for the summary service in this stack.

**Narration:** Your product calls an LLM, so it has its own risks. The OWASP Top 10 for LLM Applications, 2026 edition, keeps prompt injection first and sensitive information disclosure second, and moves excessive agency up to third. For this stack that means: wrap documents and treat model output as untrusted, give the summariser no tools or secrets, and keep personal data out of prompts and logs. Set token, rate and cost limits, filter vector search by user, and render output as plain text, never as HTML, SQL or shell.

### 58. Prompt templates: plan, learn, refactor
**What the slide shows:** Three reusable prompt templates for any task: spec first, explain to learn, and refactor safely, each with why it matters.

**Narration:** Here are three templates for everyday work. Spec first: before any code, ask for a short spec with the API contract, data changes, error cases, security concerns and the tests that prove it, plus its assumptions and questions. Explain to learn: ask the AI to explain a file to a new joiner, with the concepts it uses and what could break it, without changing code. Refactor safely: behaviour must not change, tests run before and after, tests are not edited, one small step per commit.

### 59. Prompt templates: review and verify
**What the slide shows:** Three reusable prompt templates for checking work: security review, dependency check and test audit, plus the advice to review in a fresh session.

**Narration:** And three templates for checking work. A security review against the OWASP Top 10 and your rules file, listing findings by severity, without fixing anything yet. A dependency check, where the AI lists each new package with its registry link, version, licence and reason, and you verify them yourself. And a test audit, asking how the code could be wrong while each test still passes. Run reviews in a fresh session or with a different model. An author is a weak reviewer of its own work.

### 60. Golden rules for any AI coding assistant
**What the slide shows:** Ten golden rules for working with any AI coding assistant.

**Narration:** Ten golden rules for any AI assistant. Plan before code. One task per prompt. Always reference the rules file and the fixed stack. Give current facts: the docs for your versions and the real errors. Say what must not change. Read every line, and ask why when unsure. Let tests and CI decide, and never let the AI edit tests just to pass. Never paste secrets or customer data into a prompt. Vet every new package. And if you cannot explain the code, it is not ready to merge.

### 61. Your first 30 days
**What the slide shows:** A four-week plan for a new joiner and the closing message.

**Narration:** Your first thirty days. On day one, read the slides on working safely with AI. In week one, build the rules file and the backend, with errors, logging, tracing and one feature. In week two, add PostgreSQL, then the Next.js app. In week three, set up Keycloak single sign-on, and try to break it. In week four, deploy to kind, and add CI, probes, autoscaling and a load test. Then pair with a senior on a real bug. Ship small, review everything, and let the AI type while you think.
