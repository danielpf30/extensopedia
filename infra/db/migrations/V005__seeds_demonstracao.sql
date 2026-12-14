-- V005: seeds ficticios para demonstracao do prototipo Escola-IES (#50).
-- Todos os nomes, e-mails, telefones, codigos INEP e enderecos sao ficticios.
-- Inclui os codigos de status exigidos pelos services do backend (#52, #53, #54).

-- 1. Localidades

INSERT INTO estados (sigla, nome) VALUES
    ('CE', 'Ceará'),
    ('PE', 'Pernambuco'),
    ('BA', 'Bahia'),
    ('MG', 'Minas Gerais'),
    ('SP', 'São Paulo');

INSERT INTO cidades (estado_id, nome, codigo_ibge) VALUES
    ((SELECT id FROM estados WHERE sigla = 'CE'), 'Fortaleza', '2304400'),
    ((SELECT id FROM estados WHERE sigla = 'CE'), 'Sobral', '2312908'),
    ((SELECT id FROM estados WHERE sigla = 'CE'), 'Juazeiro do Norte', '2307304'),
    ((SELECT id FROM estados WHERE sigla = 'PE'), 'Recife', '2611606'),
    ((SELECT id FROM estados WHERE sigla = 'BA'), 'Salvador', '2927408'),
    ((SELECT id FROM estados WHERE sigla = 'MG'), 'Belo Horizonte', '3106200'),
    ((SELECT id FROM estados WHERE sigla = 'SP'), 'Campinas', '3509502');

-- 2. Dominios

INSERT INTO tipos_escola (codigo, nome) VALUES
    ('EDUCACAO_INFANTIL', 'Educação Infantil'),
    ('ENSINO_FUNDAMENTAL', 'Ensino Fundamental'),
    ('ENSINO_MEDIO', 'Ensino Médio'),
    ('FUNDAMENTAL_MEDIO', 'Ensino Fundamental e Médio'),
    ('EJA', 'Educação de Jovens e Adultos (EJA)');

INSERT INTO dependencias_administrativas (codigo, nome) VALUES
    ('MUNICIPAL', 'Municipal'),
    ('ESTADUAL', 'Estadual'),
    ('FEDERAL', 'Federal');

INSERT INTO areas_tematicas (codigo, nome) VALUES
    ('EDUCACAO', 'Educação'),
    ('TECNOLOGIA', 'Tecnologia e Inclusão Digital'),
    ('SAUDE', 'Saúde e Bem-Estar'),
    ('CULTURA', 'Cultura e Artes'),
    ('MEIO_AMBIENTE', 'Meio Ambiente e Sustentabilidade'),
    ('DIREITOS_HUMANOS', 'Direitos Humanos e Cidadania');

INSERT INTO subareas (area_id, codigo, nome) VALUES
    ((SELECT id FROM areas_tematicas WHERE codigo = 'EDUCACAO'), 'FORMACAO_DOCENTE', 'Formação Docente'),
    ((SELECT id FROM areas_tematicas WHERE codigo = 'EDUCACAO'), 'ALFABETIZACAO', 'Alfabetização e Letramento'),
    ((SELECT id FROM areas_tematicas WHERE codigo = 'TECNOLOGIA'), 'LETRAMENTO_DIGITAL', 'Letramento Digital'),
    ((SELECT id FROM areas_tematicas WHERE codigo = 'TECNOLOGIA'), 'PROGRAMACAO_ROBOTICA', 'Programação e Robótica'),
    ((SELECT id FROM areas_tematicas WHERE codigo = 'SAUDE'), 'SAUDE_ESCOLAR', 'Saúde Escolar e Prevenção'),
    ((SELECT id FROM areas_tematicas WHERE codigo = 'MEIO_AMBIENTE'), 'EDUCACAO_AMBIENTAL', 'Educação Ambiental');

INSERT INTO tipos_atividade (codigo, nome) VALUES
    ('OFICINA', 'Oficina'),
    ('CURSO_CAPACITACAO', 'Curso de Capacitação'),
    ('PALESTRA', 'Palestra'),
    ('ASSESSORIA_PEDAGOGICA', 'Assessoria Pedagógica'),
    ('PROJETO_CONTINUO', 'Projeto Contínuo');

INSERT INTO prioridades (codigo, nome) VALUES
    ('BAIXA', 'Baixa'),
    ('MEDIA', 'Média'),
    ('ALTA', 'Alta'),
    ('URGENTE', 'Urgente');

INSERT INTO status_demanda (codigo, nome) VALUES
    ('PENDENTE', 'Pendente'),
    ('EM_ANDAMENTO', 'Em andamento'),
    ('CONCLUIDA', 'Concluída');

INSERT INTO status_projeto (codigo, nome) VALUES
    ('ABERTO', 'Aberto'),
    ('ATIVO', 'Ativo'),
    ('CONCLUIDO', 'Concluído'),
    ('INATIVO', 'Inativo');

INSERT INTO status_solicitacao (codigo, nome) VALUES
    ('PENDENTE', 'Pendente'),
    ('ACEITA', 'Aceita'),
    ('RECUSADA', 'Recusada'),
    ('CANCELADA', 'Cancelada');

-- 3. Escolas publicas ficticias

INSERT INTO escolas (
    nome, inep, endereco, cidade_id, url_google_maps,
    tipo_escola_id, dependencia_id, numero_alunos, site,
    contato_email, contato_telefone
) VALUES
    (
        'EMEF Horizonte do Saber (Fictícia)',
        '99000001',
        'Rua das Flores, 120 - Centro',
        (SELECT c.id FROM cidades c JOIN estados e ON e.id = c.estado_id WHERE c.nome = 'Fortaleza' AND e.sigla = 'CE'),
        'https://maps.example.com/?q=EMEF+Horizonte+do+Saber',
        (SELECT id FROM tipos_escola WHERE codigo = 'ENSINO_FUNDAMENTAL'),
        (SELECT id FROM dependencias_administrativas WHERE codigo = 'MUNICIPAL'),
        640,
        'https://horizonte-saber.example.edu.br',
        'contato@horizonte-saber.example.edu.br',
        '(85) 3000-0101'
    ),
    (
        'EEM Serra Verde (Fictícia)',
        '99000002',
        'Av. dos Estudantes, 450 - Junco',
        (SELECT c.id FROM cidades c JOIN estados e ON e.id = c.estado_id WHERE c.nome = 'Sobral' AND e.sigla = 'CE'),
        'https://maps.example.com/?q=EEM+Serra+Verde',
        (SELECT id FROM tipos_escola WHERE codigo = 'ENSINO_MEDIO'),
        (SELECT id FROM dependencias_administrativas WHERE codigo = 'ESTADUAL'),
        820,
        NULL,
        'direcao@serra-verde.example.edu.br',
        '(88) 3000-0202'
    ),
    (
        'Escola Estadual Vale das Águas (Fictícia)',
        '99000003',
        'Rua do Progresso, 89 - Boa Vista',
        (SELECT c.id FROM cidades c JOIN estados e ON e.id = c.estado_id WHERE c.nome = 'Recife' AND e.sigla = 'PE'),
        NULL,
        (SELECT id FROM tipos_escola WHERE codigo = 'FUNDAMENTAL_MEDIO'),
        (SELECT id FROM dependencias_administrativas WHERE codigo = 'ESTADUAL'),
        950,
        'https://vale-aguas.example.edu.br',
        'secretaria@vale-aguas.example.edu.br',
        '(81) 3000-0303'
    ),
    (
        'Colégio Federal Monte Claro (Fictício)',
        '99000004',
        'Alameda da Ciência, 300 - Pampulha',
        (SELECT c.id FROM cidades c JOIN estados e ON e.id = c.estado_id WHERE c.nome = 'Belo Horizonte' AND e.sigla = 'MG'),
        NULL,
        (SELECT id FROM tipos_escola WHERE codigo = 'ENSINO_MEDIO'),
        (SELECT id FROM dependencias_administrativas WHERE codigo = 'FEDERAL'),
        510,
        'https://monte-claro.example.edu.br',
        'extensao@monte-claro.example.edu.br',
        '(31) 3000-0404'
    );

-- 4. IES ficticias

INSERT INTO ies (
    nome, sigla, cidade_id, endereco, site, contato_email, contato_telefone
) VALUES
    (
        'Universidade Estadual do Litoral Norte (Fictícia)',
        'UELN',
        (SELECT c.id FROM cidades c JOIN estados e ON e.id = c.estado_id WHERE c.nome = 'Fortaleza' AND e.sigla = 'CE'),
        'Av. Universitária, 1000 - Campus Central',
        'https://ueln.example.edu.br',
        'proex@ueln.example.edu.br',
        '(85) 3100-1001'
    ),
    (
        'Instituto Tecnológico do Sertão (Fictício)',
        'ITS',
        (SELECT c.id FROM cidades c JOIN estados e ON e.id = c.estado_id WHERE c.nome = 'Sobral' AND e.sigla = 'CE'),
        'Rodovia Educacional, km 4',
        'https://its.example.edu.br',
        'extensao@its.example.edu.br',
        '(88) 3100-2002'
    ),
    (
        'Centro Universitário Atlântico Sul (Fictício)',
        'CUAS',
        (SELECT c.id FROM cidades c JOIN estados e ON e.id = c.estado_id WHERE c.nome = 'Recife' AND e.sigla = 'PE'),
        'Rua da Pesquisa, 250 - Recife Antigo',
        'https://cuas.example.edu.br',
        'parcerias@cuas.example.edu.br',
        '(81) 3100-3003'
    );

-- 5. Demandas escolares ficticias

INSERT INTO demandas (
    escola_id, titulo, descricao, area_id, tipo_atividade_id,
    recursos, cidade_id, publico_alvo, quantidade_publico,
    prioridade_id, data_limite, contato_nome, contato_email, contato_telefone,
    status_id, assumida_em, concluida_em
) VALUES
    (
        (SELECT id FROM escolas WHERE inep = '99000001'),
        'Capacitação docente em ferramentas digitais para sala de aula',
        'Formação prática para professores do ensino fundamental utilizarem recursos digitais acessíveis e planilhas pedagógicas no acompanhamento de turmas.',
        (SELECT id FROM areas_tematicas WHERE codigo = 'TECNOLOGIA'),
        (SELECT id FROM tipos_atividade WHERE codigo = 'CURSO_CAPACITACAO'),
        'Laboratório de informática com 20 computadores e projetor multimídia.',
        NULL,
        'Docentes do 6º ao 9º ano',
        28,
        (SELECT id FROM prioridades WHERE codigo = 'ALTA'),
        DATE '2026-11-30',
        'Carla Mendes (Fictícia)',
        'carla.mendes@horizonte-saber.example.edu.br',
        '(85) 99000-0101',
        (SELECT id FROM status_demanda WHERE codigo = 'PENDENTE'),
        NULL,
        NULL
    ),
    (
        (SELECT id FROM escolas WHERE inep = '99000001'),
        'Oficina de horta escolar e compostagem',
        'Implantação de canteiros didáticos e orientação sobre reaproveitamento de resíduos orgânicos com participação dos estudantes.',
        (SELECT id FROM areas_tematicas WHERE codigo = 'MEIO_AMBIENTE'),
        (SELECT id FROM tipos_atividade WHERE codigo = 'OFICINA'),
        'Área externa livre de 40m² com ponto de água.',
        NULL,
        'Estudantes do 5º ao 7º ano e professores de Ciências',
        60,
        (SELECT id FROM prioridades WHERE codigo = 'MEDIA'),
        DATE '2026-12-10',
        'Roberto Farias (Fictício)',
        'roberto.farias@horizonte-saber.example.edu.br',
        '(85) 99000-0102',
        (SELECT id FROM status_demanda WHERE codigo = 'EM_ANDAMENTO'),
        TIMESTAMPTZ '2026-11-05 14:00:00+00',
        NULL
    ),
    (
        (SELECT id FROM escolas WHERE inep = '99000002'),
        'Apoio pedagógico em metodologias ativas para o Ensino Médio',
        'Encontros formativos com equipe docente para elaboração de sequências didáticas interdisciplinares e avaliação formativa.',
        (SELECT id FROM areas_tematicas WHERE codigo = 'EDUCACAO'),
        (SELECT id FROM tipos_atividade WHERE codigo = 'ASSESSORIA_PEDAGOGICA'),
        'Auditório para 50 pessoas e material impresso básico.',
        NULL,
        'Professores das áreas de Linguagens e Ciências Humanas',
        35,
        (SELECT id FROM prioridades WHERE codigo = 'URGENTE'),
        DATE '2026-11-20',
        'Luciana Teixeira (Fictícia)',
        'luciana.teixeira@serra-verde.example.edu.br',
        '(88) 99000-0201',
        (SELECT id FROM status_demanda WHERE codigo = 'PENDENTE'),
        NULL,
        NULL
    ),
    (
        (SELECT id FROM escolas WHERE inep = '99000003'),
        'Roda de conversa sobre saúde mental e convivência escolar',
        'Atividades orientadas por equipe interdisciplinar sobre escuta ativa, prevenção ao estresse e bem-estar no ambiente escolar.',
        (SELECT id FROM areas_tematicas WHERE codigo = 'SAUDE'),
        (SELECT id FROM tipos_atividade WHERE codigo = 'PALESTRA'),
        'Quadra coberta e sistema de som.',
        NULL,
        'Docentes e estudantes do Ensino Médio',
        120,
        (SELECT id FROM prioridades WHERE codigo = 'ALTA'),
        DATE '2026-12-05',
        'Marcos Azevedo (Fictício)',
        'marcos.azevedo@vale-aguas.example.edu.br',
        '(81) 99000-0301',
        (SELECT id FROM status_demanda WHERE codigo = 'PENDENTE'),
        NULL,
        NULL
    ),
    (
        (SELECT id FROM escolas WHERE inep = '99000004'),
        'Mostra cultural de leitura e produção textual',
        'Ciclo de oficinas de escrita criativa e mediação de leitura concluído com exposição dos trabalhos na escola.',
        (SELECT id FROM areas_tematicas WHERE codigo = 'CULTURA'),
        (SELECT id FROM tipos_atividade WHERE codigo = 'PROJETO_CONTINUO'),
        'Biblioteca escolar com acervo literário.',
        NULL,
        'Estudantes do 1º e 2º ano do Ensino Médio',
        85,
        (SELECT id FROM prioridades WHERE codigo = 'BAIXA'),
        DATE '2026-10-15',
        'Patrícia Nogueira (Fictícia)',
        'patricia.nogueira@monte-claro.example.edu.br',
        NULL,
        (SELECT id FROM status_demanda WHERE codigo = 'CONCLUIDA'),
        TIMESTAMPTZ '2026-09-01 13:00:00+00',
        TIMESTAMPTZ '2026-10-18 17:30:00+00'
    );

-- 6. Projetos de extensao ficticios

INSERT INTO projetos_extensao (
    ies_id, titulo, descricao, area_id, tipo_atividade_id,
    objetivos, publico_alvo, vagas_escolas, cidade_id,
    data_inicio, data_fim, coordenador_nome, coordenador_email, coordenador_telefone,
    status_id
) VALUES
    (
        (SELECT id FROM ies WHERE sigla = 'UELN'),
        'Laboratório Aberto de Letramento Digital Docente',
        'Projeto de extensão voltado à qualificação prática de professores da rede pública no uso de tecnologias educacionais abertas.',
        (SELECT id FROM areas_tematicas WHERE codigo = 'TECNOLOGIA'),
        (SELECT id FROM tipos_atividade WHERE codigo = 'CURSO_CAPACITACAO'),
        'Capacitar docentes em ferramentas digitais colaborativas, acessibilidade e produção de materiais didáticos.',
        'Professores da Educação Básica',
        6,
        (SELECT c.id FROM cidades c JOIN estados e ON e.id = c.estado_id WHERE c.nome = 'Fortaleza' AND e.sigla = 'CE'),
        DATE '2026-11-01',
        DATE '2027-03-30',
        'Prof. Henrique Vasconcelos (Fictício)',
        'henrique.vasconcelos@ueln.example.edu.br',
        '(85) 99100-1001',
        (SELECT id FROM status_projeto WHERE codigo = 'ABERTO')
    ),
    (
        (SELECT id FROM ies WHERE sigla = 'UELN'),
        'Escolas Sustentáveis e Hortas Pedagógicas',
        'Acompanhamento técnico e oficinas práticas de agroecologia urbana e educação ambiental em escolas públicas.',
        (SELECT id FROM areas_tematicas WHERE codigo = 'MEIO_AMBIENTE'),
        (SELECT id FROM tipos_atividade WHERE codigo = 'OFICINA'),
        'Implementar hortas escolares como espaços interdisciplinares de aprendizagem e sustentabilidade.',
        'Estudantes e docentes do Ensino Fundamental',
        4,
        (SELECT c.id FROM cidades c JOIN estados e ON e.id = c.estado_id WHERE c.nome = 'Fortaleza' AND e.sigla = 'CE'),
        DATE '2026-10-15',
        DATE '2027-02-28',
        'Profa. Beatriz Sampaio (Fictícia)',
        'beatriz.sampaio@ueln.example.edu.br',
        '(85) 99100-1002',
        (SELECT id FROM status_projeto WHERE codigo = 'ATIVO')
    ),
    (
        (SELECT id FROM ies WHERE sigla = 'ITS'),
        'Rede de Formação em Metodologias Ativas',
        'Assessoria continuada e oficinas sobre aprendizagem baseada em projetos e práticas avaliativas para o Ensino Médio.',
        (SELECT id FROM areas_tematicas WHERE codigo = 'EDUCACAO'),
        (SELECT id FROM tipos_atividade WHERE codigo = 'ASSESSORIA_PEDAGOGICA'),
        'Apoiar equipes pedagógicas na construção de planos de ensino interdisciplinares.',
        'Coordenadores pedagógicos e docentes do Ensino Médio',
        5,
        (SELECT c.id FROM cidades c JOIN estados e ON e.id = c.estado_id WHERE c.nome = 'Sobral' AND e.sigla = 'CE'),
        DATE '2026-11-10',
        DATE '2027-04-20',
        'Prof. Tiago Alencar (Fictício)',
        'tiago.alencar@its.example.edu.br',
        '(88) 99100-2001',
        (SELECT id FROM status_projeto WHERE codigo = 'ABERTO')
    ),
    (
        (SELECT id FROM ies WHERE sigla = 'CUAS'),
        'Cuidado e Convivência na Escola',
        'Palestras e grupos dialógicos conduzidos por extensionistas de Psicologia e Pedagogia sobre saúde emocional na escola.',
        (SELECT id FROM areas_tematicas WHERE codigo = 'SAUDE'),
        (SELECT id FROM tipos_atividade WHERE codigo = 'PALESTRA'),
        'Promover estratégias de acolhimento, prevenção ao adoecimento e cultura de paz.',
        'Comunidade escolar do Ensino Fundamental e Médio',
        8,
        (SELECT c.id FROM cidades c JOIN estados e ON e.id = c.estado_id WHERE c.nome = 'Recife' AND e.sigla = 'PE'),
        DATE '2026-11-15',
        DATE '2027-05-15',
        'Profa. Juliana Bezerra (Fictícia)',
        'juliana.bezerra@cuas.example.edu.br',
        '(81) 99100-3001',
        (SELECT id FROM status_projeto WHERE codigo = 'ABERTO')
    ),
    (
        (SELECT id FROM ies WHERE sigla = 'ITS'),
        'Robótica Educacional com Materiais Acessíveis',
        'Oficinas itinerantes de lógica de programação e prototipagem com kits de baixo custo.',
        (SELECT id FROM areas_tematicas WHERE codigo = 'TECNOLOGIA'),
        (SELECT id FROM tipos_atividade WHERE codigo = 'OFICINA'),
        'Despertar o interesse científico de jovens por meio de desafios práticos em equipe.',
        'Estudantes do 8º ano ao Ensino Médio',
        3,
        NULL,
        DATE '2026-12-01',
        DATE '2027-06-30',
        'Prof. Eduardo Montenegro (Fictício)',
        'eduardo.montenegro@its.example.edu.br',
        NULL,
        (SELECT id FROM status_projeto WHERE codigo = 'ABERTO')
    );

-- 7. Solicitacoes de parceria ficticias

INSERT INTO solicitacoes_parceria (
    projeto_id, demanda_id, mensagem, status_id, respondida_em
) VALUES
    (
        (SELECT id FROM projetos_extensao WHERE titulo = 'Laboratório Aberto de Letramento Digital Docente'),
        (SELECT id FROM demandas WHERE titulo = 'Capacitação docente em ferramentas digitais para sala de aula'),
        'Temos interesse em alinhar o módulo inicial de ferramentas digitais com os 28 docentes da escola.',
        (SELECT id FROM status_solicitacao WHERE codigo = 'PENDENTE'),
        NULL
    ),
    (
        (SELECT id FROM projetos_extensao WHERE titulo = 'Escolas Sustentáveis e Hortas Pedagógicas'),
        (SELECT id FROM demandas WHERE titulo = 'Oficina de horta escolar e compostagem'),
        'Parceria confirmada para início das oficinas práticas na área externa da escola.',
        (SELECT id FROM status_solicitacao WHERE codigo = 'ACEITA'),
        TIMESTAMPTZ '2026-11-05 14:00:00+00'
    ),
    (
        (SELECT id FROM projetos_extensao WHERE titulo = 'Rede de Formação em Metodologias Ativas'),
        (SELECT id FROM demandas WHERE titulo = 'Apoio pedagógico em metodologias ativas para o Ensino Médio'),
        'Proposta de cronograma com quatro encontros presenciais em Sobral.',
        (SELECT id FROM status_solicitacao WHERE codigo = 'PENDENTE'),
        NULL
    ),
    (
        (SELECT id FROM projetos_extensao WHERE titulo = 'Robótica Educacional com Materiais Acessíveis'),
        (SELECT id FROM demandas WHERE titulo = 'Mostra cultural de leitura e produção textual'),
        'Escopo técnico não aderente à demanda cultural informada neste semestre.',
        (SELECT id FROM status_solicitacao WHERE codigo = 'RECUSADA'),
        TIMESTAMPTZ '2026-10-02 16:30:00+00'
    );
