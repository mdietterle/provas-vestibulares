-- =====================================================================
-- PROVA DE SQL COM VARIANTES - ZELADORIA MUNICIPAL
-- Gabarito de todas as variantes (PostgreSQL / Supabase)
-- Banco: 01_ddl.sql + 02_inserts.sql (os mesmos da prova anterior)
--
-- Cada questão tem 2 ou 3 variantes. O aluno escolhe a variante pelos
-- dígitos da matrícula (ver 03_exercicios_variantes.md).
-- Abaixo de cada consulta está o resultado esperado, gerado no PostgreSQL 15.
-- Soluções diferentes valem nota cheia se produzirem o mesmo resultado.
-- =====================================================================


-- =====================================================================
-- QUESTÃO 1 (0,5) - JOIN
-- =====================================================================

-- Q1 V1: solicitações de origem APLICATIVO ou OUVIDORIA
SELECT s.id_solicitacao,
       s.data_abertura,
       s.origem,
       e.nome      AS espaco_publico,
       b.nome      AS bairro,
       t.descricao AS tipo_servico
FROM solicitacao s
JOIN espaco_publico e ON e.id_espaco       = s.id_espaco
JOIN bairro         b ON b.id_bairro       = e.id_bairro
JOIN tipo_servico   t ON t.id_tipo_servico = s.id_tipo_servico
WHERE s.origem IN ('APLICATIVO', 'OUVIDORIA')
ORDER BY s.data_abertura;
-- Resultado esperado:
--  id_solicitacao | data_abertura |   origem   |       espaco_publico        |      bairro       |         tipo_servico         
-- ----------------+---------------+------------+-----------------------------+-------------------+------------------------------
--               1 | 2026-08-03    | APLICATIVO | Praça da Matriz             | Centro            | Poda de árvores
--               4 | 2026-08-12    | APLICATIVO | Parque Municipal das Águas  | Jardim das Flores | Roçada e capina
--               6 | 2026-08-22    | OUVIDORIA  | Quadra Poliesportiva Jardim | Jardim das Flores | Troca de lâmpada
--               8 | 2026-09-03    | APLICATIVO | Praça do Coreto             | Vila Nova         | Limpeza e coleta de entulho
--              11 | 2026-09-25    | APLICATIVO | Rua das Indústrias          | Parque Industrial | Tapa-buraco
--              12 | 2026-10-02    | APLICATIVO | Mirante da Colina           | Alto da Colina    | Troca de lâmpada
--              14 | 2026-10-07    | OUVIDORIA  | Praça do Coreto             | Vila Nova         | Pintura de mobiliário urbano
--              16 | 2026-10-15    | APLICATIVO | Praça da Matriz             | Centro            | Limpeza e coleta de entulho
--              18 | 2026-10-28    | APLICATIVO | Parque Linear do Córrego    | Parque Industrial | Poda de árvores
--              19 | 2026-11-03    | OUVIDORIA  | Canteiro da Av. Brasil      | Vila Nova         | Poda de árvores
--              20 | 2026-11-10    | APLICATIVO | Quadra Poliesportiva Jardim | Jardim das Flores | Pintura de mobiliário urbano

-- Q1 V2: solicitações abertas entre 01/09/2026 e 31/10/2026
SELECT s.id_solicitacao,
       s.data_abertura,
       s.status,
       e.nome      AS espaco_publico,
       b.regiao    AS regiao,
       t.descricao AS tipo_servico
FROM solicitacao s
JOIN espaco_publico e ON e.id_espaco       = s.id_espaco
JOIN bairro         b ON b.id_bairro       = e.id_bairro
JOIN tipo_servico   t ON t.id_tipo_servico = s.id_tipo_servico
WHERE s.data_abertura BETWEEN '2026-09-01' AND '2026-10-31'
ORDER BY s.data_abertura DESC;
-- Resultado esperado:
--  id_solicitacao | data_abertura |    status    |       espaco_publico       | regiao  |         tipo_servico         
-- ----------------+---------------+--------------+----------------------------+---------+------------------------------
--              18 | 2026-10-28    | ABERTA       | Parque Linear do Córrego   | LESTE   | Poda de árvores
--              17 | 2026-10-20    | CONCLUIDA    | Parque Municipal das Águas | NORTE   | Troca de lâmpada
--              16 | 2026-10-15    | CONCLUIDA    | Praça da Matriz            | CENTRAL | Limpeza e coleta de entulho
--              15 | 2026-10-10    | CONCLUIDA    | Praça Tiradentes           | CENTRAL | Limpeza e coleta de entulho
--              14 | 2026-10-07    | CANCELADA    | Praça do Coreto            | SUL     | Pintura de mobiliário urbano
--              13 | 2026-10-05    | ABERTA       | Canteiro da Av. Central    | CENTRAL | Roçada e capina
--              12 | 2026-10-02    | CONCLUIDA    | Mirante da Colina          | OESTE   | Troca de lâmpada
--              11 | 2026-09-25    | EM_ANDAMENTO | Rua das Indústrias         | LESTE   | Tapa-buraco
--              10 | 2026-09-10    | CONCLUIDA    | Rua das Indústrias         | LESTE   | Tapa-buraco
--               9 | 2026-09-08    | EM_ANDAMENTO | Parque Linear do Córrego   | LESTE   | Roçada e capina
--               8 | 2026-09-03    | CONCLUIDA    | Praça do Coreto            | SUL     | Limpeza e coleta de entulho
--               7 | 2026-09-01    | CONCLUIDA    | Canteiro da Av. Brasil     | SUL     | Roçada e capina


-- =====================================================================
-- QUESTÃO 2 (0,5) - GROUP BY
-- =====================================================================

-- Q2 V1: espaços por região do bairro
SELECT b.regiao,
       COUNT(*)       AS quantidade_espacos,
       SUM(e.area_m2) AS area_total_m2
FROM espaco_publico e
JOIN bairro b ON b.id_bairro = e.id_bairro
GROUP BY b.regiao
ORDER BY area_total_m2 DESC;
-- Resultado esperado:
--  regiao  | quantidade_espacos | area_total_m2 
-- ---------+--------------------+---------------
--  NORTE   |                  2 |      45800.00
--  LESTE   |                  2 |      24000.00
--  SUL     |                  3 |      16400.00
--  CENTRAL |                  3 |       5200.00
--  OESTE   |                  2 |       1550.00

-- Q2 V2: funcionários por cargo
SELECT cargo,
       COUNT(*)              AS quantidade,
       ROUND(AVG(salario), 2) AS media_salarial
FROM funcionario
GROUP BY cargo
ORDER BY quantidade DESC, cargo;
-- Resultado esperado:
--         cargo         | quantidade | media_salarial 
-- ----------------------+------------+----------------
--  Eletricista          |          2 |        3900.00
--  Encarregado          |          2 |        4350.00
--  Gari                 |          2 |        2200.00
--  Encarregada          |          1 |        4100.00
--  Fiscal de Posturas   |          1 |        5200.00
--  Jardineira           |          1 |        2600.00
--  Jardineiro           |          1 |        2600.00
--  Operador de Máquinas |          1 |        3400.00
--  Pintor               |          1 |        2800.00


-- =====================================================================
-- QUESTÃO 3 (1,0) - LEFT JOIN e GROUP BY
-- Ponto central das três variantes: LEFT JOIN e COUNT da coluna da
-- tabela da direita (COUNT(*) conta 1 para quem não tem nada).
-- =====================================================================

-- Q3 V1: todos os tipos de serviço e o total de solicitações
SELECT t.descricao,
       COUNT(s.id_solicitacao) AS total_solicitacoes
FROM tipo_servico t
LEFT JOIN solicitacao s ON s.id_tipo_servico = t.id_tipo_servico
GROUP BY t.id_tipo_servico, t.descricao
ORDER BY total_solicitacoes DESC, t.descricao;
-- Resultado esperado:
--           descricao           | total_solicitacoes 
-- ------------------------------+--------------------
--  Poda de árvores              |                  4
--  Roçada e capina              |                  4
--  Troca de lâmpada             |                  4
--  Limpeza e coleta de entulho  |                  3
--  Pintura de mobiliário urbano |                  3
--  Tapa-buraco                  |                  2
--  Reparo de calçada            |                  0

-- Q3 V2: todas as equipes e o total de ordens de serviço
SELECT eq.nome,
       COUNT(os.id_os) AS total_os
FROM equipe eq
LEFT JOIN ordem_servico os ON os.id_equipe = eq.id_equipe
GROUP BY eq.id_equipe, eq.nome
ORDER BY total_os DESC, eq.nome;
-- Resultado esperado:
--          nome          | total_os 
-- -----------------------+----------
--  Equipe Verde          |        6
--  Equipe Iluminação     |        4
--  Equipe Limpeza Urbana |        4
--  Equipe Asfalto        |        2
--  Equipe Pintura        |        0

-- Q3 V3: todos os bairros, quantidade de espaços e área total
SELECT b.nome,
       COUNT(e.id_espaco)          AS quantidade_espacos,
       COALESCE(SUM(e.area_m2), 0) AS area_total_m2
FROM bairro b
LEFT JOIN espaco_publico e ON e.id_bairro = b.id_bairro
GROUP BY b.id_bairro, b.nome
ORDER BY quantidade_espacos DESC, b.nome;
-- Resultado esperado:
--        nome        | quantidade_espacos | area_total_m2 
-- -------------------+--------------------+---------------
--  Centro            |                  3 |       5200.00
--  Vila Nova         |                  3 |      16400.00
--  Alto da Colina    |                  2 |       1550.00
--  Jardim das Flores |                  2 |      45800.00
--  Parque Industrial |                  2 |      24000.00
--  Recanto Verde     |                  0 |             0


-- =====================================================================
-- QUESTÃO 4 (1,0) - LEFT JOIN e COALESCE
-- Ponto central: COALESCE de um número ou data com texto exige converter
-- o valor para texto (::TEXT, CAST ... AS VARCHAR, TO_CHAR).
-- =====================================================================

-- Q4 V1: todas as OS, com textos no lugar dos nulos
SELECT os.id_os,
       e.nome                                             AS espaco_publico,
       COALESCE(os.data_conclusao::TEXT, 'EM ANDAMENTO')  AS data_conclusao,
       COALESCE(os.horas_trabalhadas::TEXT, 'NAO LANCADO') AS horas_trabalhadas
FROM ordem_servico os
JOIN solicitacao    s ON s.id_solicitacao = os.id_solicitacao
JOIN espaco_publico e ON e.id_espaco      = s.id_espaco
ORDER BY os.id_os;
-- Resultado esperado:
--  id_os |       espaco_publico        | data_conclusao | horas_trabalhadas 
-- -------+-----------------------------+----------------+-------------------
--      1 | Praça da Matriz             | 2026-08-06     | 6.0
--      2 | Praça da Matriz             | 2026-08-06     | 2.5
--      3 | Praça Tiradentes            | 2026-08-28     | 12.0
--      4 | Parque Municipal das Águas  | 2026-08-18     | 16.0
--      5 | Parque Municipal das Águas  | 2026-08-21     | 5.0
--      6 | Quadra Poliesportiva Jardim | 2026-08-30     | 3.0
--      7 | Canteiro da Av. Brasil      | 2026-09-30     | 10.0
--      8 | Praça do Coreto             | 2026-09-05     | 4.0
--      9 | Parque Linear do Córrego    | EM ANDAMENTO   | NAO LANCADO
--     10 | Rua das Indústrias          | 2026-09-15     | 8.0
--     11 | Rua das Indústrias          | EM ANDAMENTO   | 3.0
--     12 | Mirante da Colina           | 2026-10-04     | 2.0
--     13 | Praça Tiradentes            | 2026-10-12     | 5.5
--     14 | Praça da Matriz             | 2026-10-24     | 7.0
--     15 | Parque Municipal das Águas  | 2026-10-21     | 1.5
--     16 | Canteiro da Av. Brasil      | 2026-11-12     | 4.0

-- Q4 V2: todas as solicitações, com a OS e a equipe quando houver
SELECT s.id_solicitacao,
       s.data_abertura,
       s.status,
       COALESCE(os.id_os::TEXT, 'SEM OS')  AS id_os,
       COALESCE(eq.nome, 'SEM EQUIPE')     AS equipe
FROM solicitacao s
LEFT JOIN ordem_servico os ON os.id_solicitacao = s.id_solicitacao
LEFT JOIN equipe        eq ON eq.id_equipe      = os.id_equipe
ORDER BY s.id_solicitacao;
-- Resultado esperado:
--  id_solicitacao | data_abertura |    status    | id_os  |        equipe         
-- ----------------+---------------+--------------+--------+-----------------------
--               1 | 2026-08-03    | CONCLUIDA    | 1      | Equipe Verde
--               2 | 2026-08-05    | CONCLUIDA    | 2      | Equipe Iluminação
--               3 | 2026-08-10    | CONCLUIDA    | 3      | Equipe Limpeza Urbana
--               4 | 2026-08-12    | CONCLUIDA    | 4      | Equipe Verde
--               5 | 2026-08-20    | CONCLUIDA    | 5      | Equipe Verde
--               6 | 2026-08-22    | CONCLUIDA    | 6      | Equipe Iluminação
--               7 | 2026-09-01    | CONCLUIDA    | 7      | Equipe Verde
--               8 | 2026-09-03    | CONCLUIDA    | 8      | Equipe Limpeza Urbana
--               9 | 2026-09-08    | EM_ANDAMENTO | 9      | Equipe Verde
--              10 | 2026-09-10    | CONCLUIDA    | 10     | Equipe Asfalto
--              11 | 2026-09-25    | EM_ANDAMENTO | 11     | Equipe Asfalto
--              12 | 2026-10-02    | CONCLUIDA    | 12     | Equipe Iluminação
--              13 | 2026-10-05    | ABERTA       | SEM OS | SEM EQUIPE
--              14 | 2026-10-07    | CANCELADA    | SEM OS | SEM EQUIPE
--              15 | 2026-10-10    | CONCLUIDA    | 13     | Equipe Limpeza Urbana
--              16 | 2026-10-15    | CONCLUIDA    | 14     | Equipe Limpeza Urbana
--              17 | 2026-10-20    | CONCLUIDA    | 15     | Equipe Iluminação
--              18 | 2026-10-28    | ABERTA       | SEM OS | SEM EQUIPE
--              19 | 2026-11-03    | CONCLUIDA    | 16     | Equipe Verde
--              20 | 2026-11-10    | ABERTA       | SEM OS | SEM EQUIPE


-- =====================================================================
-- QUESTÃO 5 (1,0) - CASE/WHEN e GROUP BY
-- =====================================================================

-- Q5 V1: funcionários por faixa salarial
SELECT CASE
           WHEN salario <= 2500 THEN 'FAIXA 1'
           WHEN salario <= 4000 THEN 'FAIXA 2'
           ELSE 'FAIXA 3'
       END                     AS faixa,
       COUNT(*)                AS quantidade,
       ROUND(AVG(salario), 2)  AS media_salarial
FROM funcionario
GROUP BY 1
ORDER BY media_salarial;
-- Resultado esperado:
--   faixa  | quantidade | media_salarial 
-- ---------+------------+----------------
--  FAIXA 1 |          2 |        2200.00
--  FAIXA 2 |          6 |        3200.00
--  FAIXA 3 |          4 |        4500.00

-- Q5 V2: solicitações por grupo de atendimento
SELECT CASE
           WHEN prioridade IN ('URGENTE', 'ALTA') THEN 'IMEDIATO'
           WHEN prioridade = 'MEDIA'              THEN 'PROGRAMADO'
           ELSE 'ROTINA'
       END                                                    AS grupo,
       COUNT(*)                                               AS quantidade,
       SUM(CASE WHEN status = 'CONCLUIDA' THEN 1 ELSE 0 END)  AS concluidas
FROM solicitacao
GROUP BY 1
ORDER BY quantidade DESC, grupo;
-- Resultado esperado:
--    grupo    | quantidade | concluidas 
-- ------------+------------+------------
--  IMEDIATO   |          9 |          8
--  PROGRAMADO |          6 |          4
--  ROTINA     |          5 |          2

-- Q5 V3: OS por duração (data_conclusao - data_inicio)
-- Armadilha: o WHEN do NULL precisa vir primeiro, ou a OS em andamento
-- cai no ELSE e vira 'LONGA'.
SELECT CASE
           WHEN os.data_conclusao IS NULL                 THEN 'EM ANDAMENTO'
           WHEN os.data_conclusao - os.data_inicio <= 1   THEN 'RAPIDA'
           WHEN os.data_conclusao - os.data_inicio <= 5   THEN 'NORMAL'
           ELSE 'LONGA'
       END                                    AS duracao,
       COUNT(*)                               AS quantidade,
       COALESCE(SUM(os.horas_trabalhadas), 0) AS total_horas
FROM ordem_servico os
GROUP BY 1
ORDER BY quantidade DESC, duracao;
-- Resultado esperado:
--    duracao    | quantidade | total_horas 
-- --------------+------------+-------------
--  RAPIDA       |          8 |        29.5
--  LONGA        |          3 |        26.0
--  NORMAL       |          3 |        31.0
--  EM ANDAMENTO |          2 |         3.0


-- =====================================================================
-- QUESTÃO 6 (1,0) - JOIN, GROUP BY e HAVING
-- Ponto central: filtro de linha no WHERE, filtro de grupo no HAVING.
-- =====================================================================

-- Q6 V1: tipos de serviço com pelo menos 3 solicitações concluídas
SELECT t.descricao,
       COUNT(*)                  AS concluidas,
       SUM(os.horas_trabalhadas) AS total_horas
FROM solicitacao s
JOIN tipo_servico  t  ON t.id_tipo_servico = s.id_tipo_servico
JOIN ordem_servico os ON os.id_solicitacao = s.id_solicitacao
WHERE s.status = 'CONCLUIDA'
GROUP BY t.id_tipo_servico, t.descricao
HAVING COUNT(*) >= 3
ORDER BY concluidas DESC, t.descricao;
-- Resultado esperado:
--           descricao          | concluidas | total_horas 
-- -----------------------------+------------+-------------
--  Troca de lâmpada            |          4 |         9.0
--  Limpeza e coleta de entulho |          3 |        16.5
--  Poda de árvores             |          3 |        15.0

-- Q6 V2: bairros com pelo menos 3 OS concluídas
SELECT b.nome,
       COUNT(*)                  AS os_concluidas,
       SUM(os.horas_trabalhadas) AS total_horas
FROM ordem_servico os
JOIN solicitacao    s ON s.id_solicitacao = os.id_solicitacao
JOIN espaco_publico e ON e.id_espaco      = s.id_espaco
JOIN bairro         b ON b.id_bairro      = e.id_bairro
WHERE os.data_conclusao IS NOT NULL
GROUP BY b.id_bairro, b.nome
HAVING COUNT(*) >= 3
ORDER BY os_concluidas DESC, b.nome;
-- Resultado esperado:
--        nome        | os_concluidas | total_horas 
-- -------------------+---------------+-------------
--  Centro            |             5 |        33.0
--  Jardim das Flores |             4 |        25.5
--  Vila Nova         |             3 |        18.0


-- =====================================================================
-- QUESTÃO 7 (1,0) - JOIN, GROUP BY e HAVING
-- =====================================================================

-- Q7 V1: custo de cada material consumido, acima de R$ 400,00
SELECT m.nome,
       SUM(om.quantidade)                              AS quantidade_total,
       ROUND(SUM(om.quantidade * m.preco_unitario), 2) AS custo_total
FROM material m
JOIN os_material om ON om.id_material = m.id_material
GROUP BY m.id_material, m.nome
HAVING SUM(om.quantidade * m.preco_unitario) > 400
ORDER BY custo_total DESC;
-- Resultado esperado:
--             nome            | quantidade_total | custo_total 
-- ----------------------------+------------------+-------------
--  Asfalto frio (saco 25kg)   |            17.00 |     1615.00
--  Lâmpada LED 150W           |             4.00 |      720.00
--  Tinta esmalte (galão 3,6L) |             4.00 |      480.00
--  Gasolina                   |            70.00 |      434.00

-- Q7 V2: custo de material por bairro, acima de R$ 500,00
SELECT b.nome,
       ROUND(SUM(om.quantidade * m.preco_unitario), 2) AS custo_material
FROM bairro b
JOIN espaco_publico e  ON e.id_bairro       = b.id_bairro
JOIN solicitacao    s  ON s.id_espaco       = e.id_espaco
JOIN ordem_servico  os ON os.id_solicitacao = s.id_solicitacao
JOIN os_material    om ON om.id_os          = os.id_os
JOIN material       m  ON m.id_material     = om.id_material
GROUP BY b.id_bairro, b.nome
HAVING SUM(om.quantidade * m.preco_unitario) > 500
ORDER BY custo_material DESC;
-- Resultado esperado:
--        nome        | custo_material 
-- -------------------+----------------
--  Parque Industrial |        1819.00
--  Jardim das Flores |        1152.60
--  Centro            |         965.70


-- =====================================================================
-- QUESTÃO 8 (1,0) - JOIN, CASE/WHEN, GROUP BY e HAVING
-- Ponto central: contagem condicional e percentual sem divisão inteira.
-- =====================================================================

-- Q8 V1: painel por tipo de serviço (3 ou mais solicitações)
SELECT t.descricao,
       COUNT(*)                                                               AS total,
       SUM(CASE WHEN s.status = 'CONCLUIDA' THEN 1 ELSE 0 END)                AS concluidas,
       SUM(CASE WHEN s.status IN ('ABERTA', 'EM_ANDAMENTO') THEN 1 ELSE 0 END) AS pendentes,
       SUM(CASE WHEN s.status = 'CANCELADA' THEN 1 ELSE 0 END)                AS canceladas,
       ROUND(100.0 * SUM(CASE WHEN s.status = 'CONCLUIDA' THEN 1 ELSE 0 END)
             / COUNT(*), 1)                                                   AS percentual_concluido
FROM solicitacao s
JOIN tipo_servico t ON t.id_tipo_servico = s.id_tipo_servico
GROUP BY t.id_tipo_servico, t.descricao
HAVING COUNT(*) >= 3
ORDER BY percentual_concluido DESC, t.descricao;
-- Resultado esperado:
--           descricao           | total | concluidas | pendentes | canceladas | percentual_concluido 
-- ------------------------------+-------+------------+-----------+------------+----------------------
--  Limpeza e coleta de entulho  |     3 |          3 |         0 |          0 |                100.0
--  Troca de lâmpada             |     4 |          4 |         0 |          0 |                100.0
--  Poda de árvores              |     4 |          3 |         1 |          0 |                 75.0
--  Roçada e capina              |     4 |          2 |         2 |          0 |                 50.0
--  Pintura de mobiliário urbano |     3 |          1 |         1 |          1 |                 33.3

-- Q8 V2: painel por origem (4 ou mais solicitações)
SELECT s.origem,
       COUNT(*)                                                               AS total,
       SUM(CASE WHEN s.status = 'CONCLUIDA' THEN 1 ELSE 0 END)                AS concluidas,
       SUM(CASE WHEN s.status IN ('ABERTA', 'EM_ANDAMENTO') THEN 1 ELSE 0 END) AS pendentes,
       SUM(CASE WHEN s.status = 'CANCELADA' THEN 1 ELSE 0 END)                AS canceladas,
       ROUND(100.0 * SUM(CASE WHEN s.status = 'CONCLUIDA' THEN 1 ELSE 0 END)
             / COUNT(*), 1)                                                   AS percentual_concluido
FROM solicitacao s
GROUP BY s.origem
HAVING COUNT(*) >= 4
ORDER BY percentual_concluido DESC, s.origem;
-- Resultado esperado:
--     origem    | total | concluidas | pendentes | canceladas | percentual_concluido 
-- --------------+-------+------------+-----------+------------+----------------------
--  TELEFONE     |     5 |          5 |         0 |          0 |                100.0
--  APLICATIVO   |     8 |          5 |         3 |          0 |                 62.5
--  FISCALIZACAO |     4 |          2 |         2 |          0 |                 50.0


-- =====================================================================
-- QUESTÃO 9 (1,5) - LEFT JOIN, COALESCE, CASE/WHEN e GROUP BY
-- Ponto central (fan-out): juntar os_material direto repete a linha da OS
-- uma vez por material e soma a mão de obra várias vezes. O custo de
-- material precisa ser somado por OS antes da junção.
-- =====================================================================

-- Q9 V1: custos por bairro (todos os bairros)
SELECT b.nome                                                    AS bairro,
       COUNT(os.id_os)                                           AS quantidade_os,
       ROUND(COALESCE(SUM(os.horas_trabalhadas * t.custo_hora), 0), 2) AS custo_mao_obra,
       ROUND(COALESCE(SUM(mat.custo), 0), 2)                     AS custo_material,
       ROUND(COALESCE(SUM(os.horas_trabalhadas * t.custo_hora), 0)
           + COALESCE(SUM(mat.custo), 0), 2)                     AS custo_total,
       CASE
           WHEN COALESCE(SUM(os.horas_trabalhadas * t.custo_hora), 0)
              + COALESCE(SUM(mat.custo), 0) = 0     THEN 'SEM ATIVIDADE'
           WHEN COALESCE(SUM(os.horas_trabalhadas * t.custo_hora), 0)
              + COALESCE(SUM(mat.custo), 0) < 1000  THEN 'BAIXO'
           WHEN COALESCE(SUM(os.horas_trabalhadas * t.custo_hora), 0)
              + COALESCE(SUM(mat.custo), 0) < 3000  THEN 'MEDIO'
           ELSE 'ALTO'
       END                                                       AS faixa_custo
FROM bairro b
LEFT JOIN espaco_publico e  ON e.id_bairro       = b.id_bairro
LEFT JOIN solicitacao    s  ON s.id_espaco       = e.id_espaco
LEFT JOIN ordem_servico  os ON os.id_solicitacao = s.id_solicitacao
LEFT JOIN tipo_servico   t  ON t.id_tipo_servico = s.id_tipo_servico
LEFT JOIN (SELECT om.id_os, SUM(om.quantidade * m.preco_unitario) AS custo
           FROM os_material om
           JOIN material m ON m.id_material = om.id_material
           GROUP BY om.id_os) mat ON mat.id_os = os.id_os
GROUP BY b.id_bairro, b.nome
ORDER BY custo_total DESC;
-- Resultado esperado:
--       bairro       | quantidade_os | custo_mao_obra | custo_material | custo_total |  faixa_custo  
-- -------------------+---------------+----------------+----------------+-------------+---------------
--  Centro            |             5 |        2275.00 |         965.70 |     3240.70 | ALTO
--  Parque Industrial |             3 |        1320.00 |        1819.00 |     3139.00 | ALTO
--  Jardim das Flores |             4 |        1812.50 |        1152.60 |     2965.10 | MEDIO
--  Vila Nova         |             3 |        1160.00 |         454.20 |     1614.20 | MEDIO
--  Alto da Colina    |             1 |         190.00 |           0.00 |      190.00 | BAIXO
--  Recanto Verde     |             0 |           0.00 |           0.00 |        0.00 | SEM ATIVIDADE

-- Q9 V2: custos por tipo de serviço (todos os tipos)
SELECT t.descricao                                               AS tipo_servico,
       COUNT(os.id_os)                                           AS quantidade_os,
       ROUND(COALESCE(SUM(os.horas_trabalhadas * t.custo_hora), 0), 2) AS custo_mao_obra,
       ROUND(COALESCE(SUM(mat.custo), 0), 2)                     AS custo_material,
       ROUND(COALESCE(SUM(os.horas_trabalhadas * t.custo_hora), 0)
           + COALESCE(SUM(mat.custo), 0), 2)                     AS custo_total,
       CASE
           WHEN COALESCE(SUM(os.horas_trabalhadas * t.custo_hora), 0)
              + COALESCE(SUM(mat.custo), 0) = 0     THEN 'SEM ATIVIDADE'
           WHEN COALESCE(SUM(os.horas_trabalhadas * t.custo_hora), 0)
              + COALESCE(SUM(mat.custo), 0) < 1500  THEN 'BAIXO'
           WHEN COALESCE(SUM(os.horas_trabalhadas * t.custo_hora), 0)
              + COALESCE(SUM(mat.custo), 0) < 2500  THEN 'MEDIO'
           ELSE 'ALTO'
       END                                                       AS faixa_custo
FROM tipo_servico t
LEFT JOIN solicitacao   s  ON s.id_tipo_servico = t.id_tipo_servico
LEFT JOIN ordem_servico os ON os.id_solicitacao = s.id_solicitacao
LEFT JOIN (SELECT om.id_os, SUM(om.quantidade * m.preco_unitario) AS custo
           FROM os_material om
           JOIN material m ON m.id_material = om.id_material
           GROUP BY om.id_os) mat ON mat.id_os = os.id_os
GROUP BY t.id_tipo_servico, t.descricao
ORDER BY custo_total DESC;
-- Resultado esperado:
--          tipo_servico         | quantidade_os | custo_mao_obra | custo_material | custo_total |  faixa_custo  
-- ------------------------------+---------------+----------------+----------------+-------------+---------------
--  Tapa-buraco                  |             2 |        1320.00 |        1739.00 |     3059.00 | ALTO
--  Roçada e capina              |             3 |        1560.00 |         565.00 |     2125.00 | MEDIO
--  Troca de lâmpada             |             4 |         855.00 |         890.00 |     1745.00 | MEDIO
--  Poda de árvores              |             3 |        1275.00 |         367.80 |     1642.80 | MEDIO
--  Pintura de mobiliário urbano |             1 |         840.00 |         492.50 |     1332.50 | BAIXO
--  Limpeza e coleta de entulho  |             3 |         907.50 |         337.20 |     1244.70 | BAIXO
--  Reparo de calçada            |             0 |           0.00 |           0.00 |        0.00 | SEM ATIVIDADE


-- =====================================================================
-- QUESTÃO 10 (1,5) - CASE/WHEN, JOIN, GROUP BY e HAVING
-- Pontos centrais: prazo por prioridade, só solicitações concluídas,
-- "fora do prazo" com > e "mais da metade" estrito (há empate exato
-- de metade nas duas variantes).
-- =====================================================================

-- Q10 V1: por equipe; prazos URGENTE 1, ALTA 3, MEDIA 7, BAIXA 15
SELECT eq.nome                                                  AS equipe,
       COUNT(*)                                                 AS concluidas,
       ROUND(AVG(os.data_conclusao - s.data_abertura), 1)       AS tempo_medio_dias,
       SUM(CASE WHEN os.data_conclusao - s.data_abertura >
                     CASE s.prioridade WHEN 'URGENTE' THEN 1 WHEN 'ALTA' THEN 3
                                       WHEN 'MEDIA' THEN 7 ELSE 15 END
                THEN 1 ELSE 0 END)                              AS fora_do_prazo,
       CASE WHEN 2 * SUM(CASE WHEN os.data_conclusao - s.data_abertura >
                                   CASE s.prioridade WHEN 'URGENTE' THEN 1 WHEN 'ALTA' THEN 3
                                                     WHEN 'MEDIA' THEN 7 ELSE 15 END
                              THEN 1 ELSE 0 END) > COUNT(*)
            THEN 'CRITICO' ELSE 'ATENCAO' END                   AS situacao
FROM solicitacao s
JOIN ordem_servico os ON os.id_solicitacao = s.id_solicitacao
JOIN equipe        eq ON eq.id_equipe      = os.id_equipe
WHERE s.status = 'CONCLUIDA'
GROUP BY eq.id_equipe, eq.nome
HAVING SUM(CASE WHEN os.data_conclusao - s.data_abertura >
                     CASE s.prioridade WHEN 'URGENTE' THEN 1 WHEN 'ALTA' THEN 3
                                       WHEN 'MEDIA' THEN 7 ELSE 15 END
                THEN 1 ELSE 0 END) >= 1
ORDER BY fora_do_prazo DESC, tempo_medio_dias DESC, equipe;
-- Resultado esperado:
--         equipe         | concluidas | tempo_medio_dias | fora_do_prazo | situacao 
-- -----------------------+------------+------------------+---------------+----------
--  Equipe Verde          |          5 |              9.6 |             2 | ATENCAO
--  Equipe Limpeza Urbana |          4 |              7.8 |             2 | ATENCAO
--  Equipe Asfalto        |          1 |              5.0 |             1 | CRITICO
--  Equipe Iluminação     |          4 |              3.0 |             1 | ATENCAO

-- Q10 V2: por bairro; prazos URGENTE 2, ALTA 4, MEDIA 5, BAIXA 20
SELECT b.nome                                                   AS bairro,
       COUNT(*)                                                 AS concluidas,
       ROUND(AVG(os.data_conclusao - s.data_abertura), 1)       AS tempo_medio_dias,
       SUM(CASE WHEN os.data_conclusao - s.data_abertura >
                     CASE s.prioridade WHEN 'URGENTE' THEN 2 WHEN 'ALTA' THEN 4
                                       WHEN 'MEDIA' THEN 5 ELSE 20 END
                THEN 1 ELSE 0 END)                              AS fora_do_prazo,
       CASE WHEN 2 * SUM(CASE WHEN os.data_conclusao - s.data_abertura >
                                   CASE s.prioridade WHEN 'URGENTE' THEN 2 WHEN 'ALTA' THEN 4
                                                     WHEN 'MEDIA' THEN 5 ELSE 20 END
                              THEN 1 ELSE 0 END) > COUNT(*)
            THEN 'CRITICO' ELSE 'ATENCAO' END                   AS situacao
FROM solicitacao s
JOIN ordem_servico  os ON os.id_solicitacao = s.id_solicitacao
JOIN espaco_publico e  ON e.id_espaco       = s.id_espaco
JOIN bairro         b  ON b.id_bairro       = e.id_bairro
WHERE s.status = 'CONCLUIDA'
GROUP BY b.id_bairro, b.nome
HAVING SUM(CASE WHEN os.data_conclusao - s.data_abertura >
                     CASE s.prioridade WHEN 'URGENTE' THEN 2 WHEN 'ALTA' THEN 4
                                       WHEN 'MEDIA' THEN 5 ELSE 20 END
                THEN 1 ELSE 0 END) >= 1
ORDER BY fora_do_prazo DESC, tempo_medio_dias DESC, bairro;
-- Resultado esperado:
--       bairro       | concluidas | tempo_medio_dias | fora_do_prazo | situacao 
-- -------------------+------------+------------------+---------------+----------
--  Vila Nova         |          3 |             13.3 |             2 | CRITICO
--  Jardim das Flores |          4 |              4.0 |             2 | ATENCAO
--  Centro            |          5 |              6.6 |             1 | ATENCAO
--  Parque Industrial |          1 |              5.0 |             1 | CRITICO
