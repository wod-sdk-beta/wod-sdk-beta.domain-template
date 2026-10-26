using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;
using WoW.Two.Sdk.Beta.Be.Data.EntityFrameworkCore.Sqlite;
using WoW.Two.Sdk.Beta.Be.Observability.HealthChecks;
using WoW.Two.Sdk.Beta.Be.Sample.Greetings;
using WoW.Two.Sdk.Beta.Be.Sample.Module.Greetings;
using WoW.Two.Sdk.Beta.Be.Sample.Module.Persistence;

namespace WoW.Two.Sdk.Beta.Be.Sample.Module;

/// <summary>Registers the in-process Sample module (Form 1).</summary>
public static class SampleModuleServiceCollectionExtensions
{
    /// <summary>Registers <see cref="IGreetingsBroker"/> over the module's store, and the store's readiness check.</summary>
    /// <param name="services">The service collection to configure.</param>
    /// <returns>The options builder, through which the host sets the connection string; it is read on first use.</returns>
    public static OptionsBuilder<SampleModuleOptions> AddSample(this IServiceCollection services)
    {
        ArgumentNullException.ThrowIfNull(services);

        services.TryAddSingleton(TimeProvider.System);
        services.AddDbContext<SampleDbContext>((provider, options) =>
            options.UseSqliteConventional(provider.GetRequiredService<IOptions<SampleModuleOptions>>().Value.ConnectionString));
        services.AddScoped<IGreetingsBroker, ModuleGreetingsBroker>();
        services.AddHealthChecks().AddDatabaseReadinessCheck<SampleDbContext>();

        return services.AddOptions<SampleModuleOptions>()
            .Validate(options => !string.IsNullOrWhiteSpace(options.ConnectionString), "SampleModuleOptions.ConnectionString must be set.");
    }
}
