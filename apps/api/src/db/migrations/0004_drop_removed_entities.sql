-- Remove legacy entities no longer used by the app.
DROP TABLE IF EXISTS `self_assessments`;
DROP TABLE IF EXISTS `prospectus`;
DROP TABLE IF EXISTS `prerequisites`;

-- Remove evaluator metadata from academic standings if it exists.
SET @fk_name := (
  SELECT CONSTRAINT_NAME
  FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'academic_standings'
    AND COLUMN_NAME = 'evaluated_by'
    AND REFERENCED_TABLE_NAME = 'users'
  LIMIT 1
);
SET @drop_fk_sql := IF(
  @fk_name IS NOT NULL,
  CONCAT('ALTER TABLE `academic_standings` DROP FOREIGN KEY `', @fk_name, '`'),
  'SELECT 1'
);
PREPARE drop_fk_stmt FROM @drop_fk_sql;
EXECUTE drop_fk_stmt;
DEALLOCATE PREPARE drop_fk_stmt;

ALTER TABLE `academic_standings` DROP COLUMN IF EXISTS `evaluated_by`;
ALTER TABLE `academic_standings` DROP COLUMN IF EXISTS `evaluated_at`;