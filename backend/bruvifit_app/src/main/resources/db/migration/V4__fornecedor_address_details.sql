SET @sql_numero = IF(
    EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'fornecedor' AND column_name = 'numero'),
    'SELECT 1',
    'ALTER TABLE fornecedor ADD COLUMN numero VARCHAR(45)'
);
PREPARE stmt_numero FROM @sql_numero;
EXECUTE stmt_numero;
DEALLOCATE PREPARE stmt_numero;

SET @sql_bairro = IF(
    EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'fornecedor' AND column_name = 'bairro'),
    'SELECT 1',
    'ALTER TABLE fornecedor ADD COLUMN bairro VARCHAR(45)'
);
PREPARE stmt_bairro FROM @sql_bairro;
EXECUTE stmt_bairro;
DEALLOCATE PREPARE stmt_bairro;
