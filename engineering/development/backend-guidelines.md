# {{REPO_NAME}} — Backend Development Guidelines

Defer to wod-ws/conventions/development/backend/ and the domain repo shape in
wod-ws/conventions/development/repo/structure/domain-structure.md. Repo deltas:

- `packages/*` are the NuGet family: packable, XML docs, warnings as errors, a `README.md` beside each csproj (all set
  by path in `Directory.Build.props`). `service/` and `tests/` are not packable.
- A new package is a `packages/{Layer}/WoD.Sdk.Beta.Be.Sample.{Layer}.csproj`; its file name is its package id, its
  namespaces root at `WoD.Sdk.Beta.Be.Sample`, and its row joins `engineering/architecture/package-registry.md`.
- `Domain` holds the shared entities, value objects and business enums and references the kernel only; the template ships
  none, so a domain's first entity arrives with its first table migration. The contract (`Abstractions`) references it.
- The contract (`Abstractions`) holds no DI registration, options binding or I/O; a new broker member gets a
  conformance case in `packages/Testing` that every implementation passes.
- Store: PostgreSQL through `DatabaseSettings:ConnectionString` (`DB_CONNECTION` wins). The module owns the named set
  and schema `sample` (`SampleModuleConstants`), claimed as `module` in a Form 1 product and as `service` by
  `Sample.Api`. Tables live in that schema and carry the `sample_` prefix. A new table is a new
  `packages/Module/Migrations/NNN-name/{Apply,Rollback}.sql` pair, starting at `002`; never edit an applied one. Each
  file is idempotent and expands, or carries `-- @contract since=vX.Y`; the migrations tier lints and proves both.
- `dotnet Sample.Api.dll migrate` is the deploy's step; `check`, `plan` and `sets --json` write nothing.
- `dotnet test Sample.BackendServices.slnx` runs every tier; the backend build needs Node and pnpm for the pages, and
  every tier but unit and architecture needs Docker.
- `tests/Sample.Tests.Architecture` is the required architecture tier, free of I/O: entity naming (`*Entity`, singular) over
  the packages' assemblies and the module's `SampleDbContext`, plus the layer rule `Layers/DomainReferenceTests` (Domain
  references the BCL and the kernel only). A new package holding entities joins `EntityNamingTests`; `Domain` joins it
  with its first entity.
