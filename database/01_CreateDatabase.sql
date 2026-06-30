/*
================================================================================
  WFIMS - Workforce Intelligence & Management System
  Script: 01_CreateDatabase.sql
  Platform: SQL Server 2022
================================================================================
*/
USE master;
GO

IF EXISTS (SELECT 1 FROM sys.databases WHERE name = N'WFIMS')
BEGIN
    ALTER DATABASE WFIMS SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE WFIMS;
END
GO

-- Use SQL Server default data/log folders (works on LocalDB, Express, and full editions).
CREATE DATABASE WFIMS;
GO

ALTER DATABASE WFIMS SET RECOVERY FULL;
ALTER DATABASE WFIMS SET READ_COMMITTED_SNAPSHOT ON;
ALTER DATABASE WFIMS SET ALLOW_SNAPSHOT_ISOLATION ON;
GO

USE WFIMS;
GO

PRINT 'Database WFIMS created successfully (dbo schema).';
GO
