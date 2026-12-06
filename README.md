# {{REPO_NAME}}

> **Template** — stamped by `create-repo` with `SHAPE=domain`; replace every `{{PLACEHOLDER}}`, delete this blockquote.

{{ONE_LINE_WHAT_THIS_IS}}

## Artifacts

| Artifact | Registry | Line · tag | Install |
|---|---|---|---|
| `WoW2.Sdk.Beta.Be.Sample.Abstractions` — the contract | nuget.org | `10.y.z-beta` · `be-v*` | `dotnet add package WoW2.Sdk.Beta.Be.Sample.Abstractions --prerelease` |
| `WoW2.Sdk.Beta.Be.Sample.Module` — Form 1, in process | nuget.org | `10.y.z-beta` · `be-v*` | `dotnet add package WoW2.Sdk.Beta.Be.Sample.Module --prerelease` |
| `WoW2.Sdk.Beta.Be.Sample.Client` — Forms 2 and 3, over HTTP | nuget.org | `10.y.z-beta` · `be-v*` | `dotnet add package WoW2.Sdk.Beta.Be.Sample.Client --prerelease` |
| `WoW2.Sdk.Beta.Be.Sample.Testing` — fake and conformance suite | nuget.org | `10.y.z-beta` · `be-v*` | `dotnet add package WoW2.Sdk.Beta.Be.Sample.Testing --prerelease` |
| `@wow-two-beta/fe-sample` — contract mirror, widget, forward, admin panels | npm | `0.0.z` · `fe-v*` | `pnpm add @wow-two-beta/fe-sample` |
| `sample` service image | GHCR | `X.Y.Z` · `v*` | `ghcr.io/wow-two-sdk-beta/{{REPO_NAME}}/sample`, deployed by Wheelhouse |

A product pins the family with one `SampleSdkVersion` property beside `BackendSdkVersion`.

## Forms

```csharp
// Form 1 — in process, over the product's own PostgreSQL database; its migrate verbs apply the module's set
services.AddSample().Configure(options => options.ConnectionString = "...");

// Forms 2 and 3 — over the running Sample service; the product's code does not change
services.AddSampleClient(options => options.BaseAddress = new Uri("https://sample.example.com/"));
```

## Layout

```
product/                 ← the capability: spec, state, features, flows, brand (no code)
engineering/             ← the how: architecture (contract, package registry), planning, deployment, scripts
└── codebase/
    ├── sample.backend-services/    ← packages/ (the NuGet family) · service/Sample.Api · tests/
    └── sample.frontend-services/   ← packages/fe-sample (npm) · apps/web (hosted pages + console)
```

## Run it (dev)

```bash
# Database: the compose file's local PostgreSQL (port in engineering/deployment/deployment.md); appsettings.Local.json
# (gitignored) points the service at it, read because the https launch profile sets LOCAL_SETTINGS=true. A local run
# applies pending migrations at boot.
docker compose -f engineering/deployment/docker-compose.yml up -d database

# Service
cd engineering/codebase/sample.backend-services && dotnet run --project service/Sample.Api --launch-profile https

# Pages and console, proxied to the service
cd engineering/codebase/sample.frontend-services && pnpm install --frozen-lockfile && pnpm dev
```

## Test it

```bash
# Backend: unit, architecture, integration, E2E, conformance and migrations tiers; integration, E2E, conformance and migrations run PostgreSQL in Docker
# (Testcontainers), and the build also builds the frontend workspace, so Node and pnpm are required
cd engineering/codebase/sample.backend-services && dotnet test Sample.BackendServices.slnx

# Frontend: lint, tests (builds fe-sample first), production build, packed-consumer check
cd engineering/codebase/sample.frontend-services && pnpm lint && pnpm test && pnpm build && pnpm check:package

# Release scripts: the tag version logic
bash engineering/scripts/test-next-version.sh
```

## Pointers

- Capability spec: `product/product.md` · state and decisions: `product/context.md`
- Contract: `engineering/architecture/contract.md` · packages: `engineering/architecture/package-registry.md`
- Releases: `engineering/scripts/scripts.md` · deployment: `engineering/deployment/deployment.md`
- Plan: `engineering/planning/backlog.md` · active version: newest `engineering/planning/version-track/v{X.Y}/`
- Conventions: `wow-two-ws/conventions/development/repo/structure/domain-structure.md`
