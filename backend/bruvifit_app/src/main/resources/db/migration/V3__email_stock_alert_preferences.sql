-- Opt-in is off for existing accounts; users enable it in Configurações.
ALTER TABLE usuario
    ADD COLUMN notificacoes_email TINYINT NOT NULL DEFAULT 0;

-- Tracks one successful email per active low-stock episode.
ALTER TABLE alerta
    ADD COLUMN email_enviado TINYINT NOT NULL DEFAULT 0;
