#!/usr/bin/env bash
# Restores the packed nupkgs in a throwaway consumer, as a product would take them, and compiles a composition root
# that wires both forms behind the contract plus the test kit. A private packages folder keeps the local versions
# out of the machine's NuGet cache.
#
#   pack-smoke.sh <artifact-dir> <version>
set -euo pipefail

artifacts=$(cd "${1:?usage: pack-smoke.sh <artifact-dir> <version>}" && pwd)
version=${2:?pass the packed version}

consumer=$(mktemp -d)
trap 'rm -rf "$consumer"' EXIT

cat > "$consumer/nuget.config" <<XML
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <packageSources>
    <clear />
    <add key="local" value="$artifacts" />
    <add key="nuget.org" value="https://api.nuget.org/v3/index.json" />
    <add key="wod-sdk-beta" value="https://nuget.pkg.github.com/wod-sdk-beta/index.json" />
  </packageSources>
  <packageSourceCredentials>
    <wod-sdk-beta>
      <add key="Username" value="wod" />
      <add key="ClearTextPassword" value="%WOD_PACKAGES_TOKEN%" />
    </wod-sdk-beta>
  </packageSourceCredentials>
  <packageSourceMapping>
    <packageSource key="local">
      <package pattern="WoD.*" />
    </packageSource>
    <packageSource key="wod-sdk-beta">
      <package pattern="WoD.*" />
    </packageSource>
    <packageSource key="nuget.org">
      <package pattern="*" />
    </packageSource>
  </packageSourceMapping>
</configuration>
XML

cat > "$consumer/Consumer.csproj" <<XML
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net11.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="WoD.Sdk.Beta.Be.Sample.Module" Version="$version" />
    <PackageReference Include="WoD.Sdk.Beta.Be.Sample.Client" Version="$version" />
    <PackageReference Include="WoD.Sdk.Beta.Be.Sample.Testing" Version="$version" />
  </ItemGroup>
</Project>
XML

cat > "$consumer/Program.cs" <<CS
using Microsoft.Extensions.DependencyInjection;
using WoD.Sdk.Beta.Be.Sample.Client;
using WoD.Sdk.Beta.Be.Sample.Module;
using WoD.Sdk.Beta.Be.Sample.Testing.Greetings;

var formOne = new ServiceCollection();
formOne.AddSample().Configure(options => options.ConnectionString = "Host=localhost;Database=sample");

var formThree = new ServiceCollection();
formThree.AddSampleClient(options => options.BaseAddress = new Uri("https://service.example.test/"));

Console.WriteLine(\$"pack smoke: {nameof(GreetingsBrokerConformance)} and both forms resolve from the packed family");
CS

# No HTTP cache: a core version published minutes ago must resolve, not a cached index that predates it.
dotnet restore "$consumer/Consumer.csproj" --packages "$consumer/packages" --no-http-cache -v quiet
dotnet build "$consumer/Consumer.csproj" --no-restore -nologo -v quiet
dotnet "$consumer/bin/Debug/net11.0/Consumer.dll"
