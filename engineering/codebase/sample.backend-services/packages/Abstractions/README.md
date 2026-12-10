# WoD.Sdk.Beta.Be.Sample.Abstractions

The Sample contract: `IGreetingsBroker`, `GreetingModel`, `GreetingConstants`, `GreetingRouteConstants` and the
`GreetingErrors` catalogue. A product's Domain and Application projects reference this package only; its composition
root picks an implementation:

- `WoD.Sdk.Beta.Be.Sample.Module` — Form 1, in process, over the product's own database.
- `WoD.Sdk.Beta.Be.Sample.Client` — Forms 2 and 3, over the running Sample service.

```bash
dotnet add package WoD.Sdk.Beta.Be.Sample.Abstractions --prerelease
```
