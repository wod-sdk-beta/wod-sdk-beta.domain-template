# {{REPO_NAME}} — Package registry

*Last updated: {{YYYY-MM-DD}}*

> Every package this repo publishes, one version line per registry. Layer rules:
> wow-two-ws/conventions/development/repo/structure/domain-structure.md § Layers.

| Package | Layer | References | Heavy deps | Forms | Consumers |
|---|---|---|---|---|---|
| `WoW2.Sdk.Beta.Be.Sample.Abstractions` | contract | the kernel `WoW2.Sdk.Beta.Be.Abstractions` only; no framework reference | none | all | {{product Domain/Application projects}} |
| `WoW2.Sdk.Beta.Be.Sample.Module` | forms | Abstractions, core | none | 1 | {{products}}, `service/Sample.Api` |
| `WoW2.Sdk.Beta.Be.Sample.Client` | forms | Abstractions, core | none | 2, 3 | {{products}} |
| `WoW2.Sdk.Beta.Be.Sample.Testing` | test kit | Abstractions, `WoW2.Sdk.Beta.Be.Testing` | xunit (via be Testing) | all | test projects |
| `@wow-two-beta/fe-sample` | fe | peers `@wow-two-beta/fe` `>=0.0.n <0.1.0`, `vue` | none | all | {{frontends}}, `apps/web` |
