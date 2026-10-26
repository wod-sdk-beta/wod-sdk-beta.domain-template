namespace WoW.Two.Sdk.Beta.Be.Sample.Module;

/// <summary>Holds the settings of the in-process Sample module.</summary>
public sealed class SampleModuleOptions
{
    /// <summary>Gets or sets the SQLite connection string of the store that holds the Sample tables.</summary>
    public string ConnectionString { get; set; } = string.Empty;
}
