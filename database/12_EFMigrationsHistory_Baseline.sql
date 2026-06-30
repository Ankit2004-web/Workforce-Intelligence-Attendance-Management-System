/*
================================================================================
  WFIMS - Script: 12_EFMigrationsHistory_Baseline.sql
  Creates dbo.__EFMigrationsHistory and marks InitialCreate as applied.
  Run this ONCE on databases that were built from SQL scripts (02-10)
  before switching to EF Core migrations.
================================================================================
*/
USE WFIMS;
GO

IF OBJECT_ID(N'wf.__EFMigrationsHistory', N'U') IS NOT NULL
BEGIN
    DROP TABLE wf.__EFMigrationsHistory;
    PRINT 'Removed legacy wf.__EFMigrationsHistory.';
END

IF NOT EXISTS (SELECT 1 FROM sys.objects WHERE schema_id = SCHEMA_ID(N'wf'))
   AND EXISTS (SELECT 1 FROM sys.schemas WHERE name = N'wf')
BEGIN
    DROP SCHEMA wf;
    PRINT 'Dropped empty wf schema.';
END
GO

IF OBJECT_ID(N'dbo.__EFMigrationsHistory', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.__EFMigrationsHistory
    (
        MigrationId    NVARCHAR(150) NOT NULL,
        ProductVersion NVARCHAR(32)  NOT NULL,
        CONSTRAINT PK___EFMigrationsHistory PRIMARY KEY (MigrationId)
    );
    PRINT 'Created dbo.__EFMigrationsHistory.';
END
ELSE
BEGIN
    PRINT 'dbo.__EFMigrationsHistory already exists.';
END
GO

IF NOT EXISTS (
    SELECT 1
    FROM dbo.__EFMigrationsHistory
    WHERE MigrationId = N'20260629101407_InitialCreate'
)
BEGIN
    INSERT INTO dbo.__EFMigrationsHistory (MigrationId, ProductVersion)
    VALUES (N'20260629101407_InitialCreate', N'10.0.8');
    PRINT 'Registered baseline migration: 20260629101407_InitialCreate';
END
ELSE
BEGIN
    PRINT 'Baseline migration already registered.';
END
GO
