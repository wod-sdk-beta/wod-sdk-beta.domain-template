using AwesomeAssertions;
using WoD.Sdk.Beta.Be.Sample.Domain;

namespace Sample.Tests.Architecture.Layers;

/// <summary>
/// Dependency rule over the domain layer (domain-structure.md § Layers): the Domain package references the BCL and the
/// kernel <c>WoD.Sdk.Beta.Be.Abstractions</c> only — never core (<c>WoD.Sdk.Beta.Be</c>), a web or data framework
/// (<c>Microsoft.AspNetCore*</c>, <c>Microsoft.EntityFrameworkCore*</c>), a third-party package or another Sample
/// package. It reads the assembly's references, so it holds while the package is a marker and once it holds entities.
/// </summary>
public sealed class DomainReferenceTests
{
    private const string KernelAssemblyName = "WoD.Sdk.Beta.Be.Abstractions";

    [Fact]
    public void Domain_ShouldReferenceOnlyTheBclAndTheKernel()
    {
        var offending = typeof(SampleDomainAssembly).Assembly
            .GetReferencedAssemblies()
            .Select(reference => reference.Name ?? string.Empty)
            .Where(name => !IsBcl(name) && name != KernelAssemblyName)
            .Order(StringComparer.Ordinal)
            .ToList();

        offending.Should().BeEmpty("the domain layer references the BCL and {0} only", KernelAssemblyName);
    }

    private static bool IsBcl(string assemblyName) =>
        assemblyName is "mscorlib" or "netstandard" or "System"
        || assemblyName.StartsWith("System.", StringComparison.Ordinal);
}
