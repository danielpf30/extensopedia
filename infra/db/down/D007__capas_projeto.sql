ALTER TABLE projetos_extensao
    DROP CONSTRAINT IF EXISTS chk_projetos_extensao_imagem_capa,
    DROP CONSTRAINT IF EXISTS uk_projetos_extensao_imagem_capa,
    DROP COLUMN IF EXISTS imagem_capa_tipo,
    DROP COLUMN IF EXISTS imagem_capa_id;
