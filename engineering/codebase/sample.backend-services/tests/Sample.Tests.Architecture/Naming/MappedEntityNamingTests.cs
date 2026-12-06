using Microsoft.EntityFrameworkCore;
using WoW.Two.Sdk.Beta.Be.Sample.Module.Persistence;
using WoW.Two.Sdk.Beta.Be.Testing.Data.Architecture;

namespace Sample.Tests.Architecture.Naming;

/// <summary>
/// Entity rule over the module's context: every entity <c>SampleDbContext</c> maps ends with <c>Entity</c>
/// (entity convention § Type name). The context is built over a host that does not exist, so no connection opens.
/// </summary>
public sealed class MappedEntityNamingTests : MappedEntityNamingTestBase
{
    protected override DbContext CreateContext() =>
        new SampleDbContext(
            new DbContextOptionsBuilder<SampleDbContext>()
                .UseNpgsql("Host=127.0.0.1;Port=1;Database=architecture;Username=none;Password=none")
                .Options);
}
