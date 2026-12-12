# {{REPO_NAME}} — Package registry

*Last updated: {{YYYY-MM-DD}}*

> Every package this repo publishes, one version line per registry. Layer rules:
> wod-ws/conventions/development/repo/structure/domain-structure.md § Layers.

| Package | Layer | References | Heavy deps | Forms | Consumers |
|---|---|---|---|---|---|
| `WoD.Sdk.Beta.Be.Sample.Domain` | domain | the kernel `WoD.Sdk.Beta.Be.Abstractions` only; no framework reference | none | all | Abstractions, {{product Domain projects}} |
| `WoD.Sdk.Beta.Be.Sample.Abstractions` | contract | Domain, the kernel `WoD.Sdk.Beta.Be.Abstractions`; no framework reference | none | all | {{product Domain/Application projects}} |
| `WoD.Sdk.Beta.Be.Sample.Module` | forms | Abstractions, core | none | 1 | {{products}}, `service/Sample.Api` |
| `WoD.Sdk.Beta.Be.Sample.Client` | forms | Abstractions, core | none | 2, 3 | {{products}} |
| `WoD.Sdk.Beta.Be.Sample.Testing` | test kit | Abstractions, `WoD.Sdk.Beta.Be.Testing` | xunit (via be Testing) | all | test projects |
| `@wod-sdk-beta/fe-sample` | fe | peers `@wod-sdk-beta/fe` `>=0.0.n <0.1.0`, `vue` | none | all | {{frontends}}, `apps/web` |
