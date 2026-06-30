# Reorganizes backend into backend/AttendanceSystem/ with beginner-friendly folders
$ErrorActionPreference = "Stop"
$srcRoot = "c:\Users\AB162671\Desktop\Attendance-System\backend\src"
$destRoot = "c:\Users\AB162671\Desktop\Attendance-System\backend\AttendanceSystem"

if (Test-Path $destRoot) {
    Remove-Item $destRoot -Recurse -Force
}

$folders = @(
    "Controllers", "DTOs", "Models/Entities", "Models/Common", "Models/Enums",
    "Data/Configurations", "Data/Extensions", "Services/Interfaces", "Services/Implementations",
    "Repositories/Interfaces", "Repositories/Implementations", "Middleware/Behaviors",
    "Handlers/Commands", "Handlers/Queries", "Validators", "Helpers/Constants",
    "Helpers/Mappings", "Helpers/Identity", "Helpers/Identity/Models", "Configuration", "Properties"
)
foreach ($f in $folders) {
    New-Item -ItemType Directory -Path (Join-Path $destRoot $f) -Force | Out-Null
}

function Copy-FileWithNs {
    param($Source, $Dest, $NsFrom, $NsTo)
    $content = Get-Content $Source -Raw -Encoding UTF8
    if ($NsFrom -and $NsTo) {
        $content = $content -replace [regex]::Escape($NsFrom), $NsTo
    }
    $destDir = Split-Path $Dest -Parent
    if (-not (Test-Path $destDir)) { New-Item -ItemType Directory -Path $destDir -Force | Out-Null }
    Set-Content -Path $Dest -Value $content -Encoding UTF8 -NoNewline
}

# API root files
Copy-Item "$srcRoot\AttendanceSystem.API\Program.cs" "$destRoot\Program.cs"
Copy-Item "$srcRoot\AttendanceSystem.API\appsettings.json" "$destRoot\appsettings.json"
if (Test-Path "$srcRoot\AttendanceSystem.API\appsettings.Development.json") {
    Copy-Item "$srcRoot\AttendanceSystem.API\appsettings.Development.json" "$destRoot\appsettings.Development.json"
}

# Controllers
Get-ChildItem "$srcRoot\AttendanceSystem.API\Controllers\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Controllers\$($_.Name)" `
        "namespace AttendanceSystem.API.Controllers" "namespace AttendanceSystem.Controllers"
}

# Middleware (from Extensions)
Get-ChildItem "$srcRoot\AttendanceSystem.API\Extensions\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Middleware\$($_.Name)" `
        "namespace AttendanceSystem.API.Extensions" "namespace AttendanceSystem.Middleware"
}

# Domain entities -> Models/Entities
Get-ChildItem "$srcRoot\AttendanceSystem.Domain\Entities\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Models\Entities\$($_.Name)" `
        "namespace AttendanceSystem.Domain.Entities" "namespace AttendanceSystem.Models.Entities"
}

# Domain common
Get-ChildItem "$srcRoot\AttendanceSystem.Domain\Common\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Models\Common\$($_.Name)" `
        "namespace AttendanceSystem.Domain.Common" "namespace AttendanceSystem.Models.Common"
}

# Domain enums
Get-ChildItem "$srcRoot\AttendanceSystem.Domain\Enums\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Models\Enums\$($_.Name)" `
        "namespace AttendanceSystem.Domain.Enums" "namespace AttendanceSystem.Models.Enums"
}

# Domain constants -> Helpers/Constants
Get-ChildItem "$srcRoot\AttendanceSystem.Domain\Constants\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Helpers\Constants\$($_.Name)" `
        "namespace AttendanceSystem.Domain.Constants" "namespace AttendanceSystem.Helpers.Constants"
}

# Domain exceptions
if (Test-Path "$srcRoot\AttendanceSystem.Domain\Exceptions") {
    Get-ChildItem "$srcRoot\AttendanceSystem.Domain\Exceptions\*.cs" | ForEach-Object {
        Copy-FileWithNs $_.FullName "$destRoot\Models\Common\$($_.Name)" `
            "namespace AttendanceSystem.Domain.Exceptions" "namespace AttendanceSystem.Models.Common"
    }
}

# Domain AssemblyReference
if (Test-Path "$srcRoot\AttendanceSystem.Domain\AssemblyReference.cs") {
    Copy-FileWithNs "$srcRoot\AttendanceSystem.Domain\AssemblyReference.cs" "$destRoot\Configuration\AssemblyReference.cs" `
        "namespace AttendanceSystem.Domain" "namespace AttendanceSystem.Configuration"
}

# Application Common Models
Get-ChildItem "$srcRoot\AttendanceSystem.Application\Common\Models\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Models\Common\$($_.Name)" `
        "namespace AttendanceSystem.Application.Common.Models" "namespace AttendanceSystem.Models.Common"
}

# Application Mappings
Get-ChildItem "$srcRoot\AttendanceSystem.Application\Common\Mappings\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Helpers\Mappings\$($_.Name)" `
        "namespace AttendanceSystem.Application.Common.Mappings" "namespace AttendanceSystem.Helpers.Mappings"
}

# Application Constants
Get-ChildItem "$srcRoot\AttendanceSystem.Application\Common\Constants\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Helpers\Constants\$($_.Name)" `
        "namespace AttendanceSystem.Application.Common.Constants" "namespace AttendanceSystem.Helpers.Constants"
}

# Application Behaviors
Get-ChildItem "$srcRoot\AttendanceSystem.Application\Common\Behaviors\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Middleware\Behaviors\$($_.Name)" `
        "namespace AttendanceSystem.Application.Common.Behaviors" "namespace AttendanceSystem.Middleware.Behaviors"
}

# Repository interfaces
Get-ChildItem "$srcRoot\AttendanceSystem.Application\Common\Interfaces\Persistence\Repositories\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Repositories\Interfaces\$($_.Name)" `
        "namespace AttendanceSystem.Application.Common.Interfaces.Persistence.Repositories" "namespace AttendanceSystem.Repositories.Interfaces"
}

# Other persistence interfaces
Get-ChildItem "$srcRoot\AttendanceSystem.Application\Common\Interfaces\Persistence\*.cs" -ErrorAction SilentlyContinue | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Repositories\Interfaces\$($_.Name)" `
        "namespace AttendanceSystem.Application.Common.Interfaces.Persistence" "namespace AttendanceSystem.Repositories.Interfaces"
}

Get-ChildItem "$srcRoot\AttendanceSystem.Application\Common\Interfaces\*.cs" -ErrorAction SilentlyContinue | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Services\Interfaces\$($_.Name)" `
        "namespace AttendanceSystem.Application.Common.Interfaces" "namespace AttendanceSystem.Services.Interfaces"
}

# Features - DTOs, Services, Commands, Queries, Validators, Helpers
Get-ChildItem "$srcRoot\AttendanceSystem.Application\Features" -Directory | ForEach-Object {
    $feature = $_.Name
    $featureFolder = $_.FullName

    if (Test-Path "$featureFolder\DTOs") {
        New-Item -ItemType Directory -Path "$destRoot\DTOs\$feature" -Force | Out-Null
        Get-ChildItem "$featureFolder\DTOs\*.cs" | ForEach-Object {
            Copy-FileWithNs $_.FullName "$destRoot\DTOs\$feature\$($_.Name)" `
                "namespace AttendanceSystem.Application.Features.$feature.DTOs" "namespace AttendanceSystem.DTOs.$feature"
        }
    }

    if (Test-Path "$featureFolder\Services") {
        Get-ChildItem "$featureFolder\Services\*.cs" | ForEach-Object {
            if ($_.Name -like "I*.cs") {
                Copy-FileWithNs $_.FullName "$destRoot\Services\Interfaces\$($_.Name)" `
                    "namespace AttendanceSystem.Application.Features.$feature.Services" "namespace AttendanceSystem.Services.Interfaces"
            } else {
                Copy-FileWithNs $_.FullName "$destRoot\Services\Implementations\$($_.Name)" `
                    "namespace AttendanceSystem.Application.Features.$feature.Services" "namespace AttendanceSystem.Services.Implementations"
            }
        }
    }

    if (Test-Path "$featureFolder\Commands") {
        New-Item -ItemType Directory -Path "$destRoot\Handlers\Commands\$feature" -Force | Out-Null
        Get-ChildItem "$featureFolder\Commands\*.cs" | ForEach-Object {
            Copy-FileWithNs $_.FullName "$destRoot\Handlers\Commands\$feature\$($_.Name)" `
                "namespace AttendanceSystem.Application.Features.$feature.Commands" "namespace AttendanceSystem.Handlers.Commands.$feature"
        }
    }

    if (Test-Path "$featureFolder\Queries") {
        New-Item -ItemType Directory -Path "$destRoot\Handlers\Queries\$feature" -Force | Out-Null
        Get-ChildItem "$featureFolder\Queries\*.cs" | ForEach-Object {
            Copy-FileWithNs $_.FullName "$destRoot\Handlers\Queries\$feature\$($_.Name)" `
                "namespace AttendanceSystem.Application.Features.$feature.Queries" "namespace AttendanceSystem.Handlers.Queries.$feature"
        }
    }

    if (Test-Path "$featureFolder\Validators") {
        New-Item -ItemType Directory -Path "$destRoot\Validators\$feature" -Force | Out-Null
        Get-ChildItem "$featureFolder\Validators\*.cs" | ForEach-Object {
            Copy-FileWithNs $_.FullName "$destRoot\Validators\$feature\$($_.Name)" `
                "namespace AttendanceSystem.Application.Features.$feature.Validators" "namespace AttendanceSystem.Validators.$feature"
        }
    }

    if (Test-Path "$featureFolder\Helpers") {
        Get-ChildItem "$featureFolder\Helpers\*.cs" | ForEach-Object {
            Copy-FileWithNs $_.FullName "$destRoot\Helpers\$($_.Name)" `
                "namespace AttendanceSystem.Application.Features.$feature.Helpers" "namespace AttendanceSystem.Helpers"
        }
    }
}

# LeavePolicy service has interface in same file - already handled

# Application DI
Copy-FileWithNs "$srcRoot\AttendanceSystem.Application\DependencyInjection.cs" "$destRoot\Configuration\ApplicationServiceExtensions.cs" `
    "namespace AttendanceSystem.Application" "namespace AttendanceSystem.Configuration"

# Infrastructure
Copy-FileWithNs "$srcRoot\AttendanceSystem.Infrastructure\DependencyInjection.cs" "$destRoot\Configuration\InfrastructureServiceExtensions.cs" `
    "namespace AttendanceSystem.Infrastructure" "namespace AttendanceSystem.Configuration"

Copy-FileWithNs "$srcRoot\AttendanceSystem.Infrastructure\Persistence\Context\AppDbContext.cs" "$destRoot\Data\ApplicationDbContext.cs" `
    "namespace AttendanceSystem.Infrastructure.Persistence.Context" "namespace AttendanceSystem.Data"

(Get-Content "$destRoot\Data\ApplicationDbContext.cs" -Raw) -replace '\bAppDbContext\b', 'ApplicationDbContext' | Set-Content "$destRoot\Data\ApplicationDbContext.cs" -NoNewline

Get-ChildItem "$srcRoot\AttendanceSystem.Infrastructure\Persistence\Configurations\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Data\Configurations\$($_.Name)" `
        "namespace AttendanceSystem.Infrastructure.Persistence.Configurations" "namespace AttendanceSystem.Data.Configurations"
}

Get-ChildItem "$srcRoot\AttendanceSystem.Infrastructure\Persistence\Extensions\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Data\Extensions\$($_.Name)" `
        "namespace AttendanceSystem.Infrastructure.Persistence.Extensions" "namespace AttendanceSystem.Data.Extensions"
}

Get-ChildItem "$srcRoot\AttendanceSystem.Infrastructure\Persistence\Repositories\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Repositories\Implementations\$($_.Name)" `
        "namespace AttendanceSystem.Infrastructure.Persistence.Repositories" "namespace AttendanceSystem.Repositories.Implementations"
}

Get-ChildItem "$srcRoot\AttendanceSystem.Infrastructure\Identity\*.cs" | ForEach-Object {
    Copy-FileWithNs $_.FullName "$destRoot\Helpers\Identity\$($_.Name)" `
        "namespace AttendanceSystem.Infrastructure.Identity" "namespace AttendanceSystem.Helpers.Identity"
}

if (Test-Path "$srcRoot\AttendanceSystem.Infrastructure\Identity\Models") {
    Get-ChildItem "$srcRoot\AttendanceSystem.Infrastructure\Identity\Models\*.cs" | ForEach-Object {
        Copy-FileWithNs $_.FullName "$destRoot\Helpers\Identity\Models\$($_.Name)" `
            "namespace AttendanceSystem.Infrastructure.Identity.Models" "namespace AttendanceSystem.Helpers.Identity.Models"
    }
}

# Global namespace replacements in all dest files
$replacements = @(
    @("AttendanceSystem.Infrastructure.Persistence.Context", "AttendanceSystem.Data"),
    @("AttendanceSystem.Infrastructure.Persistence.Repositories", "AttendanceSystem.Repositories.Implementations"),
    @("AttendanceSystem.Infrastructure.Persistence.Configurations", "AttendanceSystem.Data.Configurations"),
    @("AttendanceSystem.Infrastructure.Persistence.Extensions", "AttendanceSystem.Data.Extensions"),
    @("AttendanceSystem.Infrastructure.Identity.Models", "AttendanceSystem.Helpers.Identity.Models"),
    @("AttendanceSystem.Infrastructure.Identity", "AttendanceSystem.Helpers.Identity"),
    @("AttendanceSystem.Infrastructure", "AttendanceSystem.Configuration"),
    @("AttendanceSystem.Application.Common.Interfaces.Persistence.Repositories", "AttendanceSystem.Repositories.Interfaces"),
    @("AttendanceSystem.Application.Common.Interfaces.Persistence", "AttendanceSystem.Repositories.Interfaces"),
    @("AttendanceSystem.Application.Common.Interfaces", "AttendanceSystem.Services.Interfaces"),
    @("AttendanceSystem.Application.Common.Mappings", "AttendanceSystem.Helpers.Mappings"),
    @("AttendanceSystem.Application.Common.Models", "AttendanceSystem.Models.Common"),
    @("AttendanceSystem.Application.Common.Constants", "AttendanceSystem.Helpers.Constants"),
    @("AttendanceSystem.Application.Common.Behaviors", "AttendanceSystem.Middleware.Behaviors"),
    @("AttendanceSystem.Application", "AttendanceSystem.Configuration"),
    @("AttendanceSystem.Domain.Entities", "AttendanceSystem.Models.Entities"),
    @("AttendanceSystem.Domain.Common", "AttendanceSystem.Models.Common"),
    @("AttendanceSystem.Domain.Enums", "AttendanceSystem.Models.Enums"),
    @("AttendanceSystem.Domain.Constants", "AttendanceSystem.Helpers.Constants"),
    @("AttendanceSystem.Domain.Exceptions", "AttendanceSystem.Models.Common"),
    @("AttendanceSystem.Domain", "AttendanceSystem.Models"),
    @("AttendanceSystem.API.Extensions", "AttendanceSystem.Middleware"),
    @("AttendanceSystem.API.Controllers", "AttendanceSystem.Controllers"),
    @("using AttendanceEntity = AttendanceSystem.Domain.Entities.Attendance", "using AttendanceEntity = AttendanceSystem.Models.Entities.Attendance"),
    @("AttendanceSystem.Domain.Entities.", "AttendanceSystem.Models.Entities."),
    @("\bAppDbContext\b", "ApplicationDbContext")
)

Get-ChildItem $destRoot -Recurse -Filter "*.cs" | ForEach-Object {
    $content = Get-Content $_.FullName -Raw -Encoding UTF8
    foreach ($pair in $replacements) {
        if ($pair[0] -match '^\\b') {
            $content = $content -replace $pair[0], $pair[1]
        } else {
            $content = $content -replace [regex]::Escape($pair[0]), $pair[1]
        }
    }
    # Fix feature-specific namespaces that may remain
    $content = $content -replace 'AttendanceSystem\.Configuration\.Features\.([^.]+)\.DTOs', 'AttendanceSystem.DTOs.$1'
    $content = $content -replace 'AttendanceSystem\.Configuration\.Features\.([^.]+)\.Services', 'AttendanceSystem.Services.Implementations'
    $content = $content -replace 'AttendanceSystem\.Configuration\.Features\.([^.]+)\.Commands', 'AttendanceSystem.Handlers.Commands.$1'
    $content = $content -replace 'AttendanceSystem\.Configuration\.Features\.([^.]+)\.Queries', 'AttendanceSystem.Handlers.Queries.$1'
    $content = $content -replace 'AttendanceSystem\.Configuration\.Features\.([^.]+)\.Validators', 'AttendanceSystem.Validators.$1'
    Set-Content $_.FullName -Value $content -Encoding UTF8 -NoNewline
}

Write-Host "Migration complete: $destRoot"
