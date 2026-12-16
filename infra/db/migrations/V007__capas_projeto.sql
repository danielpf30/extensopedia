ALTER TABLE projetos_extensao
    ADD COLUMN imagem_capa_id uuid,
    ADD COLUMN imagem_capa_tipo varchar(32);

ALTER TABLE projetos_extensao
    ADD CONSTRAINT uk_projetos_extensao_imagem_capa UNIQUE (imagem_capa_id),
    ADD CONSTRAINT chk_projetos_extensao_imagem_capa CHECK (
        (imagem_capa_id IS NULL AND imagem_capa_tipo IS NULL)
        OR (imagem_capa_id IS NOT NULL AND imagem_capa_tipo IN ('image/png', 'image/jpeg'))
    );
