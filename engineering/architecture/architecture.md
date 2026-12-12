# {{REPO_NAME}} — Architecture

*Last updated: {{YYYY-MM-DD}}*

One contract, two registrations, one service that hosts the first.

```
product Domain / Application ──► Abstractions (contract) ──► Domain (entities, value objects, business enums)
product composition root ──► Module (Form 1)  or  Client (Forms 2/3)
service/Sample.Api ──► Module (ProjectReference), + HTTP mirror of the contract + hosted pages (apps/web)
Client ──HTTP──► service/Sample.Api ──► Module ──► the service's store
```

| Form | Registration | Store owner |
|---|---|---|
| 1 · library | `services.AddSample()` + the module's migrations | the consumer |
| 2 · self-hosted | `services.AddSampleClient(…)` + a `sample` container the consumer runs | the consumer's container |
| 3 · provided | `services.AddSampleClient(…)` | the central instance |

| Project | Responsibility |
|---|---|
| `packages/Domain` | the domain layer — shared entities, value objects, business enums; the kernel only; none ships until a domain's first table |
| `packages/Abstractions` | the contract — broker, model, constants, errors; references Domain and the kernel; no DI, options or I/O |
| `packages/Module` | Form 1 over the module's store; embedded SQL migrations |
| `packages/Client` | Forms 2/3 over the service's HTTP API |
| `packages/Testing` | the fake and the conformance suite |
| `service/Sample.Api` | hosting, the HTTP mirror of the contract, the hosted pages and console |
| `fe-sample` | the TypeScript contract mirror, the embeddable widget, the forward to the hosted page, the management screens (`./admin`) |
| `apps/web` | hosted pages (`/greet`) and console (`/`, composing `fe-sample/admin`), on `fe-sample` through its exports |
