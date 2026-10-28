namespace WoW.Two.Sdk.Beta.Be.Sample.Module;

/// <summary>Holds the settings of the in-process Sample module.</summary>
public sealed class SampleModuleOptions
{
    /// <summary>Gets or sets the PostgreSQL connection string of the database that holds the module's schema.</summary>
    public string ConnectionString { get; set; } = string.Empty;
}
