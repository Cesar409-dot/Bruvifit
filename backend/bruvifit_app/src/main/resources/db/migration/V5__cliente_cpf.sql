SET @sql_cpf = IF(
    EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'cliente' AND column_name = 'cpf'),
    'SELECT 1',
    'ALTER TABLE cliente ADD COLUMN cpf VARCHAR(11)'
);
PREPARE stmt_cpf FROM @sql_cpf;
EXECUTE stmt_cpf;
DEALLOCATE PREPARE stmt_cpf;
