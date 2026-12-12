# WoD.Sdk.Beta.Be.Sample.Domain

The Sample domain layer: the entities, value objects and business enums the contract and the forms share. It
references the kernel `WoD.Sdk.Beta.Be.Abstractions` only — no core, no framework reference, no third-party package —
and holds no options binding, DI registration or I/O. `WoD.Sdk.Beta.Be.Sample.Abstractions` references it, so a product
that takes the contract takes these types with it.

The template ships none: a domain's first entity arrives with its first table migration (`002-…` in the module's
`Migrations/`), then its `DbSet` in the module's context. `SampleDomainAssembly` marks the assembly for the
architecture tier.

```bash
dotnet add package WoD.Sdk.Beta.Be.Sample.Domain --prerelease
```
