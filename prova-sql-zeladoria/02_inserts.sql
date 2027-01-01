-- =====================================================================
-- PROVA DE BANCO DE DADOS - COMANDOS SQL
-- Banco: ZELADORIA MUNICIPAL
-- Arquivo 2/2: carga de dados (rodar depois do 01_ddl.sql)
-- =====================================================================

-- ---------------------------------------------------------------------
-- Bairros (o bairro 6 não tem nenhum espaço público cadastrado)
-- ---------------------------------------------------------------------
INSERT INTO bairro (id_bairro, nome, regiao) VALUES
(1, 'Centro',            'CENTRAL'),
(2, 'Jardim das Flores', 'NORTE'),
(3, 'Vila Nova',         'SUL'),
(4, 'Parque Industrial', 'LESTE'),
(5, 'Alto da Colina',    'OESTE'),
(6, 'Recanto Verde',     'NORTE');

-- ---------------------------------------------------------------------
-- Espaços públicos
-- ---------------------------------------------------------------------
INSERT INTO espaco_publico (id_espaco, nome, tipo, area_m2, id_bairro) VALUES
(1,  'Praça da Matriz',             'PRACA',     2500.00, 1),
(2,  'Praça Tiradentes',            'PRACA',     1800.00, 1),
(3,  'Parque Municipal das Águas',  'PARQUE',   45000.00, 2),
(4,  'Quadra Poliesportiva Jardim', 'QUADRA',     800.00, 2),
(5,  'Canteiro da Av. Brasil',      'CANTEIRO',  1200.00, 3),
(6,  'Praça do Coreto',             'PRACA',     3200.00, 3),
(7,  'Parque Linear do Córrego',    'PARQUE',   18000.00, 4),
(8,  'Rua das Indústrias',          'VIA',       6000.00, 4),
(9,  'Mirante da Colina',           'PRACA',      950.00, 5),
(10, 'Quadra de Areia da Colina',   'QUADRA',     600.00, 5),
(11, 'Canteiro da Av. Central',     'CANTEIRO',   900.00, 1),
(12, 'Bosque dos Ipês',             'PARQUE',   12000.00, 3);

-- ---------------------------------------------------------------------
-- Equipes (a equipe 5 ainda não recebeu nenhuma ordem de serviço)
-- ---------------------------------------------------------------------
INSERT INTO equipe (id_equipe, nome, turno) VALUES
(1, 'Equipe Verde',          'MANHA'),
(2, 'Equipe Asfalto',        'MANHA'),
(3, 'Equipe Iluminação',     'NOITE'),
(4, 'Equipe Limpeza Urbana', 'TARDE'),
(5, 'Equipe Pintura',        'TARDE');

-- ---------------------------------------------------------------------
-- Funcionários (a fiscal Sandra não pertence a nenhuma equipe)
-- ---------------------------------------------------------------------
INSERT INTO funcionario (id_funcionario, nome, cargo, salario, data_admissao, id_equipe) VALUES
(1,  'Carlos Souza',   'Encarregado',          4200.00, '2015-03-02', 1),
(2,  'Ana Lima',       'Jardineira',           2600.00, '2019-07-15', 1),
(3,  'João Pereira',   'Jardineiro',           2600.00, '2021-02-01', 1),
(4,  'Marcos Alves',   'Encarregado',          4500.00, '2012-05-10', 2),
(5,  'Pedro Santos',   'Operador de Máquinas', 3400.00, '2018-09-03', 2),
(6,  'Luciana Rocha',  'Eletricista',          3900.00, '2016-11-21', 3),
(7,  'Rafael Costa',   'Eletricista',          3900.00, '2022-04-04', 3),
(8,  'Beatriz Melo',   'Encarregada',          4100.00, '2014-08-18', 4),
(9,  'Tiago Nunes',    'Gari',                 2200.00, '2020-01-13', 4),
(10, 'Fernanda Dias',  'Gari',                 2200.00, '2023-06-26', 4),
(11, 'Rogério Lopes',  'Pintor',               2800.00, '2024-02-05', 5),
(12, 'Sandra Vieira',  'Fiscal de Posturas',   5200.00, '2010-10-01', NULL);

-- ---------------------------------------------------------------------
-- Tipos de serviço (o tipo 7 nunca foi solicitado)
-- ---------------------------------------------------------------------
INSERT INTO tipo_servico (id_tipo_servico, descricao, custo_hora) VALUES
(1, 'Poda de árvores',              85.00),
(2, 'Roçada e capina',              60.00),
(3, 'Tapa-buraco',                 120.00),
(4, 'Troca de lâmpada',             95.00),
(5, 'Limpeza e coleta de entulho',  55.00),
(6, 'Pintura de mobiliário urbano', 70.00),
(7, 'Reparo de calçada',           110.00);

-- ---------------------------------------------------------------------
-- Solicitações
-- ---------------------------------------------------------------------
INSERT INTO solicitacao (id_solicitacao, id_espaco, id_tipo_servico, data_abertura, prioridade, status, origem, descricao) VALUES
(1,  1, 1, '2026-08-03', 'MEDIA',   'CONCLUIDA',    'APLICATIVO',   'Galhos encostando na fiação'),
(2,  1, 4, '2026-08-05', 'ALTA',    'CONCLUIDA',    'TELEFONE',     'Três postes apagados'),
(3,  2, 6, '2026-08-10', 'BAIXA',   'CONCLUIDA',    'FISCALIZACAO', 'Bancos descascados'),
(4,  3, 2, '2026-08-12', 'MEDIA',   'CONCLUIDA',    'APLICATIVO',   'Mato alto na trilha'),
(5,  3, 1, '2026-08-20', 'URGENTE', 'CONCLUIDA',    'TELEFONE',     'Árvore caída sobre a trilha'),
(6,  4, 4, '2026-08-22', 'ALTA',    'CONCLUIDA',    'OUVIDORIA',    'Refletores da quadra queimados'),
(7,  5, 2, '2026-09-01', 'BAIXA',   'CONCLUIDA',    'FISCALIZACAO', 'Capina do canteiro central'),
(8,  6, 5, '2026-09-03', 'MEDIA',   'CONCLUIDA',    'APLICATIVO',   'Entulho descartado ao lado do coreto'),
(9,  7, 2, '2026-09-08', 'MEDIA',   'EM_ANDAMENTO', 'FISCALIZACAO', 'Roçada das margens do córrego'),
(10, 8, 3, '2026-09-10', 'URGENTE', 'CONCLUIDA',    'TELEFONE',     'Cratera na pista'),
(11, 8, 3, '2026-09-25', 'ALTA',    'EM_ANDAMENTO', 'APLICATIVO',   'Buracos em sequência'),
(12, 9, 4, '2026-10-02', 'ALTA',    'CONCLUIDA',    'APLICATIVO',   'Mirante sem iluminação'),
(13, 11, 2, '2026-10-05', 'BAIXA',  'ABERTA',       'FISCALIZACAO', 'Grama alta no canteiro'),
(14, 6, 6, '2026-10-07', 'BAIXA',   'CANCELADA',    'OUVIDORIA',    'Pintura do coreto (duplicada)'),
(15, 2, 5, '2026-10-10', 'MEDIA',   'CONCLUIDA',    'TELEFONE',     'Restos de feira na praça'),
(16, 1, 5, '2026-10-15', 'ALTA',    'CONCLUIDA',    'APLICATIVO',   'Lixo acumulado após evento'),
(17, 3, 4, '2026-10-20', 'URGENTE', 'CONCLUIDA',    'TELEFONE',     'Poste com fio exposto'),
(18, 7, 1, '2026-10-28', 'MEDIA',   'ABERTA',       'APLICATIVO',   'Árvore com galho seco'),
(19, 5, 1, '2026-11-03', 'ALTA',    'CONCLUIDA',    'OUVIDORIA',    'Árvore bloqueando a visão do semáforo'),
(20, 4, 6, '2026-11-10', 'BAIXA',   'ABERTA',       'APLICATIVO',   'Pintar as traves da quadra');

-- ---------------------------------------------------------------------
-- Ordens de serviço (OS 9 e 11 ainda em andamento)
-- ---------------------------------------------------------------------
INSERT INTO ordem_servico (id_os, id_solicitacao, id_equipe, data_inicio, data_conclusao, horas_trabalhadas) VALUES
(1,  1,  1, '2026-08-05', '2026-08-06',  6.0),
(2,  2,  3, '2026-08-06', '2026-08-06',  2.5),
(3,  3,  4, '2026-08-20', '2026-08-28', 12.0),
(4,  4,  1, '2026-08-15', '2026-08-18', 16.0),
(5,  5,  1, '2026-08-20', '2026-08-21',  5.0),
(6,  6,  3, '2026-08-29', '2026-08-30',  3.0),
(7,  7,  1, '2026-09-15', '2026-09-30', 10.0),
(8,  8,  4, '2026-09-05', '2026-09-05',  4.0),
(9,  9,  1, '2026-09-12', NULL,          NULL),
(10, 10, 2, '2026-09-11', '2026-09-15',  8.0),
(11, 11, 2, '2026-10-01', NULL,          3.0),
(12, 12, 3, '2026-10-03', '2026-10-04',  2.0),
(13, 15, 4, '2026-10-11', '2026-10-12',  5.5),
(14, 16, 4, '2026-10-20', '2026-10-24',  7.0),
(15, 17, 3, '2026-10-20', '2026-10-21',  1.5),
(16, 19, 1, '2026-11-06', '2026-11-12',  4.0);

-- ---------------------------------------------------------------------
-- Materiais
-- ---------------------------------------------------------------------
INSERT INTO material (id_material, nome, unidade, preco_unitario) VALUES
(1, 'Saco de lixo 100L',          'UN',   2.50),
(2, 'Lâmpada LED 150W',           'UN', 180.00),
(3, 'Asfalto frio (saco 25kg)',   'SC',  95.00),
(4, 'Tinta esmalte (galão 3,6L)', 'GL', 120.00),
(5, 'Fio de nylon p/ roçadeira',  'M',    0.80),
(6, 'Gasolina',                   'L',    6.20),
(7, 'Muda de árvore nativa',      'UN',  45.00),
(8, 'Reator eletrônico',          'UN',  85.00);

-- ---------------------------------------------------------------------
-- Consumo de materiais por OS (a OS 12 não consumiu material)
-- ---------------------------------------------------------------------
INSERT INTO os_material (id_os, id_material, quantidade) VALUES
(1,  6,   5), (1,  1,  10),
(2,  2,   1),
(3,  4,   4), (3,  1,   5),
(4,  5, 200), (4,  6,  15), (4, 1, 20),
(5,  6,   8), (5,  7,   2),
(6,  2,   2), (6,  8,   1),
(7,  5, 150), (7,  6,  10),
(8,  1,  40),
(9,  5, 100),
(10, 3,  12), (10, 6,  20),
(11, 3,   5),
(13, 1,  30),
(14, 1,  50), (14, 6,   6),
(15, 2,   1), (15, 8,   1),
(16, 6,   6), (16, 7,   3);
