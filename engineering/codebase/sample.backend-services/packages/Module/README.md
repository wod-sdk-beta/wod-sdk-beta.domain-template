# WoW2.Sdk.Beta.Be.Sample.Module

Form 1 of the Sample capability: `IGreetingsBroker` in the consumer's process, over the consumer's PostgreSQL database.
The module owns the schema `sample`: `AddSample()` registers its embedded `Migrations/NNN-name/{Apply,Rollback}.sql` as
the named set `sample`, with its own history and lock, beside the consumer's own set. The consumer's `migrate` verbs
(the be sdk's `MigrateCommand`) apply it with every other set, and a local run's boot does.

```bash
dotnet add package WoW2.Sdk.Beta.Be.Sample.Module --prerelease
```

```csharp
services.AddSample().Configure(options => options.ConnectionString = "Host=…;Database=…");
```
