/*
================================================================================
  WFIMS - Master Deployment Script
  Executes all scripts in order. Update file paths as needed.
================================================================================
*/
:setvar ScriptDir "C:\Users\AB162671\Desktop\Attendance-System\database"

:r $(ScriptDir)\01_CreateDatabase.sql
:r $(ScriptDir)\02_Schema_Tables.sql
:r $(ScriptDir)\03_Indexes.sql
:r $(ScriptDir)\04_SeedData.sql

PRINT 'WFIMS database deployment complete.';
GO
