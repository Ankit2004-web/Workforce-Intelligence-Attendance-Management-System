/*
================================================================================
  WFIMS - Script: 11_MigrateWfSchemaToDbo.sql
  Moves existing objects from wf schema to dbo (team standard).
================================================================================
*/
USE WFIMS;
GO

IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = N'wf')
BEGIN
    PRINT 'wf schema not found — nothing to migrate.';
END
ELSE
BEGIN
    DECLARE @queue TABLE (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        ObjectName SYSNAME NOT NULL
    );

    INSERT INTO @queue (ObjectName)
    SELECT o.name
    FROM sys.objects o
    JOIN sys.schemas s ON s.schema_id = o.schema_id
    WHERE s.name = N'wf'
      AND o.type IN ('U', 'V', 'P', 'FN', 'IF', 'TF')
    ORDER BY CASE o.type WHEN 'U' THEN 1 WHEN 'V' THEN 2 ELSE 3 END, o.name;

    DECLARE @id INT = 1;
    DECLARE @max INT = (SELECT COUNT(*) FROM @queue);
    DECLARE @name SYSNAME;
    DECLARE @sql NVARCHAR(MAX);
    DECLARE @migrated INT = 0;

    WHILE @id <= @max
    BEGIN
        SELECT @name = ObjectName FROM @queue WHERE Id = @id;
        SET @sql = N'ALTER SCHEMA dbo TRANSFER dbo.' + QUOTENAME(@name) + N';';
        BEGIN TRY
            EXEC sys.sp_executesql @sql;
            SET @migrated += 1;
            PRINT N'Transferred dbo.' + @name + N' -> dbo.' + @name;
        END TRY
        BEGIN CATCH
            PRINT N'FAILED dbo.' + @name + N': ' + ERROR_MESSAGE();
        END CATCH;
        SET @id += 1;
    END

    IF NOT EXISTS (
        SELECT 1 FROM sys.objects o JOIN sys.schemas s ON s.schema_id = o.schema_id WHERE s.name = N'wf'
    )
    BEGIN
        DROP SCHEMA wf;
        PRINT 'Dropped empty wf schema.';
    END

    PRINT CONCAT('Migration complete. Objects transferred: ', @migrated);
END
GO
