# WoW2.Sdk.Beta.Be.Sample.Client

Forms 2 and 3 of the Sample capability: `IGreetingsBroker` over the running Sample service's HTTP API. The product
changes form by configuration: swap `AddSample()` for `AddSampleClient(…)` in its composition root; no other code
changes.

```bash
dotnet add package WoW2.Sdk.Beta.Be.Sample.Client --prerelease
```

```csharp
services.AddSampleClient(options => options.BaseAddress = new Uri("https://sample.example.com/"));
```
