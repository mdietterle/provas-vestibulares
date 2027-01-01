-- =====================================================================
-- GABARITO - PROVA DE SQL - ZELADORIA MUNICIPAL
-- Dialeto: PostgreSQL / Supabase. Resultados esperados (comentados
-- abaixo de cada consulta) gerados em PostgreSQL 15, mesma versão do
-- Supabase. Outras soluções equivalentes devem ser aceitas.
-- Pontuação: Q1-Q2 0,5 | Q3-Q8 1,0 | Q9-Q10 1,5  (total 10,0)
--
-- COMO CONFERIR NO SUPABASE (SQL Editor)
--   O SQL Editor mostra só o resultado da ÚLTIMA instrução executada.
--   Para ver cada questão, selecione apenas a consulta dela com o mouse
--   e rode a seleção (botão Run ou Ctrl/Cmd + Enter).
-- =====================================================================


-- ---------------------------------------------------------------------
-- QUESTÃO 1 (FÁCIL) - INNER JOIN
-- ---------------------------------------------------------------------
SELECT s.id_solicitacao,
       s.data_abertura,
       s.prioridade,
       e.nome       AS espaco,
       b.nome       AS bairro,
       ts.descricao AS servico
FROM solicitacao s
JOIN espaco_publico e ON e.id_espaco        = s.id_espaco
JOIN bairro b         ON b.id_bairro        = e.id_bairro
JOIN tipo_servico ts  ON ts.id_tipo_servico = s.id_tipo_servico
WHERE s.prioridade IN ('ALTA', 'URGENTE')
ORDER BY s.data_abertura;

-- Resultado esperado (9 linhas):
--  id_solicitacao | data_abertura | prioridade |           espaco            |      bairro       |           servico
-- ----------------+---------------+------------+-----------------------------+-------------------+-----------------------------
--               2 | 2026-08-05    | ALTA       | Praça da Matriz             | Centro            | Troca de lâmpada
--               5 | 2026-08-20    | URGENTE    | Parque Municipal das Águas  | Jardim das Flores | Poda de árvores
--               6 | 2026-08-22    | ALTA       | Quadra Poliesportiva Jardim | Jardim das Flores | Troca de lâmpada
--              10 | 2026-09-10    | URGENTE    | Rua das Indústrias          | Parque Industrial | Tapa-buraco
--              11 | 2026-09-25    | ALTA       | Rua das Indústrias          | Parque Industrial | Tapa-buraco
--              12 | 2026-10-02    | ALTA       | Mirante da Colina           | Alto da Colina    | Troca de lâmpada
--              16 | 2026-10-15    | ALTA       | Praça da Matriz             | Centro            | Limpeza e coleta de entulho
--              17 | 2026-10-20    | URGENTE    | Parque Municipal das Águas  | Jardim das Flores | Troca de lâmpada
--              19 | 2026-11-03    | ALTA       | Canteiro da Av. Brasil      | Vila Nova         | Poda de árvores


-- ---------------------------------------------------------------------
-- QUESTÃO 2 (FÁCIL) - GROUP BY
-- ---------------------------------------------------------------------
SELECT tipo,
       COUNT(*)     AS qtd_espacos,
       SUM(area_m2) AS area_total_m2
FROM espaco_publico
GROUP BY tipo
ORDER BY qtd_espacos DESC, tipo;

-- Resultado esperado (5 linhas):
--    tipo   | qtd_espacos | area_total_m2
-- ----------+-------------+---------------
--  PRACA    |           4 |       8450.00
--  PARQUE   |           3 |      75000.00
--  CANTEIRO |           2 |       2100.00
--  QUADRA   |           2 |       1400.00
--  VIA      |           1 |       6000.00


-- ---------------------------------------------------------------------
-- QUESTÃO 3 (MÉDIO) - LEFT JOIN + GROUP BY
-- Ponto de atenção: COUNT(*) contaria 1 para o bairro sem solicitação;
-- o correto é COUNT(s.id_solicitacao). As duas junções precisam ser LEFT.
-- ---------------------------------------------------------------------
SELECT b.nome                  AS bairro,
       COUNT(s.id_solicitacao) AS total_solicitacoes
FROM bairro b
LEFT JOIN espaco_publico e ON e.id_bairro = b.id_bairro
LEFT JOIN solicitacao s    ON s.id_espaco = e.id_espaco
GROUP BY b.id_bairro, b.nome
ORDER BY total_solicitacoes DESC, b.nome;

-- Resultado esperado (6 linhas):
--       bairro       | total_solicitacoes
-- -------------------+--------------------
--  Centro            |                  6
--  Jardim das Flores |                  5
--  Parque Industrial |                  4
--  Vila Nova         |                  4
--  Alto da Colina    |                  1
--  Recanto Verde     |                  0


-- ---------------------------------------------------------------------
-- QUESTÃO 4 (MÉDIO) - COALESCE
-- Ponto de atenção: COALESCE exige tipos compatíveis, por isso a data
-- é convertida para texto antes de trocar o nulo por 'EM ABERTO'.
-- ---------------------------------------------------------------------
SELECT os.id_os,
       eq.nome                                                 AS equipe,
       e.nome                                                  AS espaco,
       os.data_inicio,
       COALESCE(CAST(os.data_conclusao AS VARCHAR(10)), 'EM ABERTO') AS conclusao,
       COALESCE(os.horas_trabalhadas, 0)                       AS horas
FROM ordem_servico os
JOIN equipe eq        ON eq.id_equipe     = os.id_equipe
JOIN solicitacao s    ON s.id_solicitacao = os.id_solicitacao
JOIN espaco_publico e ON e.id_espaco      = s.id_espaco
ORDER BY os.id_os;

-- Resultado esperado (16 linhas):
--  id_os |        equipe         |           espaco            | data_inicio | conclusao  | horas
-- -------+-----------------------+-----------------------------+-------------+------------+-------
--      1 | Equipe Verde          | Praça da Matriz             | 2026-08-05  | 2026-08-06 |   6.0
--      2 | Equipe Iluminação     | Praça da Matriz             | 2026-08-06  | 2026-08-06 |   2.5
--      3 | Equipe Limpeza Urbana | Praça Tiradentes            | 2026-08-20  | 2026-08-28 |  12.0
--      4 | Equipe Verde          | Parque Municipal das Águas  | 2026-08-15  | 2026-08-18 |  16.0
--      5 | Equipe Verde          | Parque Municipal das Águas  | 2026-08-20  | 2026-08-21 |   5.0
--      6 | Equipe Iluminação     | Quadra Poliesportiva Jardim | 2026-08-29  | 2026-08-30 |   3.0
--      7 | Equipe Verde          | Canteiro da Av. Brasil      | 2026-09-15  | 2026-09-30 |  10.0
--      8 | Equipe Limpeza Urbana | Praça do Coreto             | 2026-09-05  | 2026-09-05 |   4.0
--      9 | Equipe Verde          | Parque Linear do Córrego    | 2026-09-12  | EM ABERTO  |     0
--     10 | Equipe Asfalto        | Rua das Indústrias          | 2026-09-11  | 2026-09-15 |   8.0
--     11 | Equipe Asfalto        | Rua das Indústrias          | 2026-10-01  | EM ABERTO  |   3.0
--     12 | Equipe Iluminação     | Mirante da Colina           | 2026-10-03  | 2026-10-04 |   2.0
--     13 | Equipe Limpeza Urbana | Praça Tiradentes            | 2026-10-11  | 2026-10-12 |   5.5
--     14 | Equipe Limpeza Urbana | Praça da Matriz             | 2026-10-20  | 2026-10-24 |   7.0
--     15 | Equipe Iluminação     | Parque Municipal das Águas  | 2026-10-20  | 2026-10-21 |   1.5
--     16 | Equipe Verde          | Canteiro da Av. Brasil      | 2026-11-06  | 2026-11-12 |   4.0


-- ---------------------------------------------------------------------
-- QUESTÃO 5 (MÉDIO) - CASE/WHEN + GROUP BY
-- Ponto de atenção: a ordem das cláusulas WHEN importa (a primeira
-- verdadeira vence). Em PostgreSQL também é aceito GROUP BY porte.
-- ---------------------------------------------------------------------
SELECT CASE
           WHEN area_m2 <= 1000  THEN 'PEQUENO'
           WHEN area_m2 <= 10000 THEN 'MEDIO'
           ELSE 'GRANDE'
       END          AS porte,
       COUNT(*)     AS qtd_espacos,
       SUM(area_m2) AS area_total_m2
FROM espaco_publico
GROUP BY CASE
             WHEN area_m2 <= 1000  THEN 'PEQUENO'
             WHEN area_m2 <= 10000 THEN 'MEDIO'
             ELSE 'GRANDE'
         END
ORDER BY area_total_m2;

-- Resultado esperado (3 linhas):
--   porte  | qtd_espacos | area_total_m2
-- ---------+-------------+---------------
--  PEQUENO |           4 |       3250.00
--  MEDIO   |           5 |      14700.00
--  GRANDE  |           3 |      75000.00


-- ---------------------------------------------------------------------
-- QUESTÃO 6 (MÉDIO) - JOIN + GROUP BY + HAVING
-- Ponto de atenção: o filtro "concluída" é de linha (WHERE); o filtro
-- "pelo menos 4" é de grupo (HAVING).
-- ---------------------------------------------------------------------
SELECT eq.nome                   AS equipe,
       COUNT(*)                  AS os_concluidas,
       SUM(os.horas_trabalhadas) AS total_horas
FROM ordem_servico os
JOIN equipe eq ON eq.id_equipe = os.id_equipe
WHERE os.data_conclusao IS NOT NULL
GROUP BY eq.id_equipe, eq.nome
HAVING COUNT(*) >= 4
ORDER BY os_concluidas DESC, eq.nome;

-- Resultado esperado (3 linhas):
--         equipe         | os_concluidas | total_horas
-- -----------------------+---------------+-------------
--  Equipe Verde          |             5 |        41.0
--  Equipe Iluminação     |             4 |         9.0
--  Equipe Limpeza Urbana |             4 |        28.5


-- ---------------------------------------------------------------------
-- QUESTÃO 7 (MÉDIO) - JOIN + GROUP BY + HAVING com expressão
-- ---------------------------------------------------------------------
SELECT os.id_os,
       e.nome                                          AS espaco,
       ROUND(SUM(om.quantidade * m.preco_unitario), 2) AS custo_material
FROM ordem_servico os
JOIN os_material om   ON om.id_os         = os.id_os
JOIN material m       ON m.id_material    = om.id_material
JOIN solicitacao s    ON s.id_solicitacao = os.id_solicitacao
JOIN espaco_publico e ON e.id_espaco      = s.id_espaco
GROUP BY os.id_os, e.nome
HAVING SUM(om.quantidade * m.preco_unitario) > 300
ORDER BY custo_material DESC;

-- Resultado esperado (5 linhas):
--  id_os |           espaco            | custo_material
-- -------+-----------------------------+----------------
--     10 | Rua das Indústrias          |        1264.00
--      3 | Praça Tiradentes            |         492.50
--     11 | Rua das Indústrias          |         475.00
--      6 | Quadra Poliesportiva Jardim |         445.00
--      4 | Parque Municipal das Águas  |         303.00


-- ---------------------------------------------------------------------
-- QUESTÃO 8 (DIFÍCIL) - JOIN + SUM(CASE) + HAVING
-- Técnica: "agregação condicional" (uma coluna por status com
-- SUM(CASE WHEN ... THEN 1 ELSE 0 END)). Multiplicar por 100.0 evita a
-- divisão inteira.
-- ---------------------------------------------------------------------
SELECT b.nome   AS bairro,
       COUNT(*) AS total,
       SUM(CASE WHEN s.status = 'CONCLUIDA' THEN 1 ELSE 0 END)                     AS concluidas,
       SUM(CASE WHEN s.status IN ('ABERTA', 'EM_ANDAMENTO') THEN 1 ELSE 0 END)     AS pendentes,
       SUM(CASE WHEN s.status = 'CANCELADA' THEN 1 ELSE 0 END)                     AS canceladas,
       ROUND(100.0 * SUM(CASE WHEN s.status = 'CONCLUIDA' THEN 1 ELSE 0 END)
             / COUNT(*), 1)                                                        AS perc_concluido
FROM solicitacao s
JOIN espaco_publico e ON e.id_espaco = s.id_espaco
JOIN bairro b         ON b.id_bairro = e.id_bairro
GROUP BY b.id_bairro, b.nome
HAVING COUNT(*) >= 4
ORDER BY perc_concluido DESC, b.nome;

-- Resultado esperado (4 linhas):
--       bairro       | total | concluidas | pendentes | canceladas | perc_concluido
-- -------------------+-------+------------+-----------+------------+----------------
--  Centro            |     6 |          5 |         1 |          0 |           83.3
--  Jardim das Flores |     5 |          4 |         1 |          0 |           80.0
--  Vila Nova         |     4 |          3 |         0 |          1 |           75.0
--  Parque Industrial |     4 |          1 |         3 |          0 |           25.0


-- ---------------------------------------------------------------------
-- QUESTÃO 9 (DIFÍCIL) - LEFT JOIN + subconsulta agregada + COALESCE + CASE
-- Armadilha: juntar os_material direto com ordem_servico multiplica as
-- linhas da OS (uma por material), e a mão de obra é somada várias
-- vezes. Por isso o custo de material é agregado por OS ANTES da junção.
-- COALESCE trata a equipe sem OS, a OS sem horas e a OS sem material.
-- ---------------------------------------------------------------------
SELECT t.*,
       CASE
           WHEN t.custo_total = 0    THEN 'SEM ATIVIDADE'
           WHEN t.custo_total < 2000 THEN 'BAIXO'
           WHEN t.custo_total < 3500 THEN 'MEDIO'
           ELSE 'ALTO'
       END AS faixa_custo
FROM (
    SELECT eq.nome                                                    AS equipe,
           COUNT(os.id_os)                                            AS qtd_os,
           ROUND(COALESCE(SUM(os.horas_trabalhadas * ts.custo_hora), 0), 2) AS custo_mao_obra,
           ROUND(COALESCE(SUM(mat.custo_material), 0), 2)                   AS custo_material,
           ROUND(COALESCE(SUM(os.horas_trabalhadas * ts.custo_hora), 0)
                 + COALESCE(SUM(mat.custo_material), 0), 2)                 AS custo_total
    FROM equipe eq
    LEFT JOIN ordem_servico os ON os.id_equipe        = eq.id_equipe
    LEFT JOIN solicitacao s    ON s.id_solicitacao    = os.id_solicitacao
    LEFT JOIN tipo_servico ts  ON ts.id_tipo_servico  = s.id_tipo_servico
    LEFT JOIN (
        SELECT om.id_os,
               SUM(om.quantidade * m.preco_unitario) AS custo_material
        FROM os_material om
        JOIN material m ON m.id_material = om.id_material
        GROUP BY om.id_os
    ) mat ON mat.id_os = os.id_os
    GROUP BY eq.id_equipe, eq.nome
) t
ORDER BY t.custo_total DESC;

-- Resultado esperado (5 linhas):
--         equipe         | qtd_os | custo_mao_obra | custo_material | custo_total |  faixa_custo
-- -----------------------+--------+----------------+----------------+-------------+---------------
--  Equipe Verde          |      6 |        2835.00 |         932.80 |     3767.80 | ALTO
--  Equipe Asfalto        |      2 |        1320.00 |        1739.00 |     3059.00 | MEDIO
--  Equipe Limpeza Urbana |      4 |        1747.50 |         829.70 |     2577.20 | MEDIO
--  Equipe Iluminação     |      4 |         855.00 |         890.00 |     1745.00 | BAIXO
--  Equipe Pintura        |      0 |           0.00 |           0.00 |        0.00 | SEM ATIVIDADE


-- ---------------------------------------------------------------------
-- QUESTÃO 10 (DIFÍCIL) - CASE aninhado em agregação + JOIN + HAVING
-- Em PostgreSQL, DATE - DATE devolve o número de dias (inteiro).
-- Em MySQL use DATEDIFF(os.data_conclusao, s.data_abertura).
-- ---------------------------------------------------------------------
SELECT ts.descricao                          AS servico,
       COUNT(*)                              AS qtd_concluidas,
       ROUND(AVG(x.dias), 1)                 AS media_dias,
       SUM(CASE WHEN x.dias > x.prazo THEN 1 ELSE 0 END) AS fora_do_prazo,
       CASE
           WHEN SUM(CASE WHEN x.dias > x.prazo THEN 1 ELSE 0 END) * 2 > COUNT(*)
           THEN 'CRITICO'
           ELSE 'ATENCAO'
       END                                   AS situacao
FROM (
    SELECT s.id_tipo_servico,
           os.data_conclusao - s.data_abertura AS dias,
           CASE s.prioridade
               WHEN 'URGENTE' THEN 2
               WHEN 'ALTA'    THEN 5
               WHEN 'MEDIA'   THEN 10
               ELSE 20
           END AS prazo
    FROM solicitacao s
    JOIN ordem_servico os ON os.id_solicitacao = s.id_solicitacao
    WHERE s.status = 'CONCLUIDA'
) x
JOIN tipo_servico ts ON ts.id_tipo_servico = x.id_tipo_servico
GROUP BY ts.id_tipo_servico, ts.descricao
HAVING SUM(CASE WHEN x.dias > x.prazo THEN 1 ELSE 0 END) >= 1
ORDER BY fora_do_prazo DESC, media_dias DESC, servico;

-- Resultado esperado (5 linhas):
--            servico           | qtd_concluidas | media_dias | fora_do_prazo | situacao
-- -----------------------------+----------------+------------+---------------+----------
--  Roçada e capina             |              2 |       17.5 |             1 | ATENCAO
--  Tapa-buraco                 |              1 |        5.0 |             1 | CRITICO
--  Limpeza e coleta de entulho |              3 |        4.3 |             1 | ATENCAO
--  Poda de árvores             |              3 |        4.3 |             1 | ATENCAO
--  Troca de lâmpada            |              4 |        3.0 |             1 | ATENCAO
