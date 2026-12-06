using System.Reflection;
using WoW.Two.Sdk.Beta.Be.Sample.Client;
using WoW.Two.Sdk.Beta.Be.Sample.Module;
using WoW.Two.Sdk.Beta.Be.Testing.Architecture;

namespace Sample.Tests.Architecture.Naming;

/// <summary>
/// Entity rule over the packages: every entity they declare ends with <c>Entity</c> (entity convention § Type name).
/// The Abstractions package holds the contract's models only, so it declares none; add an assembly here when a package
/// starts to hold entities.
/// </summary>
public sealed class EntityNamingTests : EntityNamingTestBase
{
    protected override IEnumerable<Assembly> Assemblies =>
    [
        typeof(SampleModuleAssembly).Assembly,
        typeof(SampleClientOptions).Assembly,
    ];
}
