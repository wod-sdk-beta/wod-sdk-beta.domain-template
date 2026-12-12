# {{REPO_NAME}}

> **Template** — stamped by `create-repo` with `SHAPE=domain`; replace every `{{PLACEHOLDER}}`, delete this blockquote.

{{ONE_LINE_WHAT_THIS_IS}}

## Artifacts

| Artifact | Registry | Line · tag | Install |
|---|---|---|---|
| `WoD.Sdk.Beta.Be.Sample.Domain` — shared entities, value objects, business enums | GitHub Packages | `11.y.z-beta` · `be-v*` | `dotnet add package WoD.Sdk.Beta.Be.Sample.Domain --prerelease` |
| `WoD.Sdk.Beta.Be.Sample.Abstractions` — the contract | GitHub Packages | `11.y.z-beta` · `be-v*` | `dotnet add package WoD.Sdk.Beta.Be.Sample.Abstractions --prerelease` |
| `WoD.Sdk.Beta.Be.Sample.Module` — Form 1, in process | GitHub Packages | `11.y.z-beta` · `be-v*` | `dotnet add package WoD.Sdk.Beta.Be.Sample.Module --prerelease` |
| `WoD.Sdk.Beta.Be.Sample.Client` — Forms 2 and 3, over HTTP | GitHub Packages | `11.y.z-beta` · `be-v*` | `dotnet add package WoD.Sdk.Beta.Be.Sample.Client --prerelease` |
| `WoD.Sdk.Beta.Be.Sample.Testing` — fake and conformance suite | GitHub Packages | `11.y.z-beta` · `be-v*` | `dotnet add package WoD.Sdk.Beta.Be.Sample.Testing --prerelease` |
| `@wod-sdk-beta/fe-sample` — contract mirror, widget, forward, admin panels | GitHub Packages (npm) | `0.0.z` · `fe-v*` | `pnpm add @wod-sdk-beta/fe-sample` |
| `sample` service image | GHCR | `X.Y.Z` · `v*` | `ghcr.io/wod-sdk-beta/{{REPO_NAME}}/sample`, deployed by Wheelhouse |

A product pins the family with one `SampleSdkVersion` property beside `BackendSdkVersion`. Both feeds need a `read:packages`
token to read: map `@wod-sdk-beta:registry=https://npm.pkg.github.com` in `.npmrc` and the `wod-sdk-beta` source
(`https://nuget.pkg.github.com/wod-sdk-beta/index.json`) in `NuGet.config`, as this repository does. GitHub Packages is the only
registry while the packages are prototypes.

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
- Conventions: `wod-ws/conventions/development/repo/structure/domain-structure.md`
