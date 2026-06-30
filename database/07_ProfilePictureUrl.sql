/*
  Add profile picture storage on user accounts (shared across viewers).
*/
IF COL_LENGTH('dbo.Users', 'ProfilePictureUrl') IS NULL
BEGIN
    ALTER TABLE dbo.Users
        ADD ProfilePictureUrl NVARCHAR(MAX) NULL;
END
GO
