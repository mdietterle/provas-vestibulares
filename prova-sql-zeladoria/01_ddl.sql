-- =====================================================================
-- PROVA DE BANCO DE DADOS - COMANDOS SQL
-- Banco: ZELADORIA MUNICIPAL (manutenção de espaços públicos)
-- Dialeto: PostgreSQL / Supabase
-- Arquivo 1/2: DDL
--
-- COMO EXECUTAR NO SUPABASE
--   1. Abra o projeto > SQL Editor > New query.
--   2. Cole este arquivo inteiro e clique em Run. O Supabase avisa que
--      o script tem operação destrutiva (os DROP TABLE abaixo): confirme.
--      Os DROP servem para recriar o banco do zero se precisar.
--   3. Em outra query, cole e rode o 02_inserts.sql.
--   4. Confira em Table Editor: as 9 tabelas aparecem no schema public.
-- =====================================================================

DROP TABLE IF EXISTS os_material;
DROP TABLE IF EXISTS material;
DROP TABLE IF EXISTS ordem_servico;
DROP TABLE IF EXISTS solicitacao;
DROP TABLE IF EXISTS tipo_servico;
DROP TABLE IF EXISTS funcionario;
DROP TABLE IF EXISTS equipe;
DROP TABLE IF EXISTS espaco_publico;
DROP TABLE IF EXISTS bairro;

-- Bairros do município
CREATE TABLE bairro (
    id_bairro   INTEGER      PRIMARY KEY,
    nome        VARCHAR(80)  NOT NULL UNIQUE,
    regiao      VARCHAR(10)  NOT NULL
                CHECK (regiao IN ('CENTRAL', 'NORTE', 'SUL', 'LESTE', 'OESTE'))
);

-- Espaços públicos mantidos pela prefeitura (praças, parques, vias...)
CREATE TABLE espaco_publico (
    id_espaco   INTEGER       PRIMARY KEY,
    nome        VARCHAR(100)  NOT NULL,
    tipo        VARCHAR(10)   NOT NULL
                CHECK (tipo IN ('PRACA', 'PARQUE', 'CANTEIRO', 'QUADRA', 'VIA')),
    area_m2     NUMERIC(10,2) NOT NULL CHECK (area_m2 > 0),
    id_bairro   INTEGER       NOT NULL,
    CONSTRAINT fk_espaco_bairro FOREIGN KEY (id_bairro) REFERENCES bairro (id_bairro)
);

-- Equipes de campo da zeladoria
CREATE TABLE equipe (
    id_equipe   INTEGER      PRIMARY KEY,
    nome        VARCHAR(60)  NOT NULL UNIQUE,
    turno       VARCHAR(5)   NOT NULL CHECK (turno IN ('MANHA', 'TARDE', 'NOITE'))
);

-- Funcionários (id_equipe pode ser nulo: fiscais e administrativos)
CREATE TABLE funcionario (
    id_funcionario INTEGER       PRIMARY KEY,
    nome           VARCHAR(100)  NOT NULL,
    cargo          VARCHAR(40)   NOT NULL,
    salario        NUMERIC(10,2) NOT NULL CHECK (salario > 0),
    data_admissao  DATE          NOT NULL,
    id_equipe      INTEGER,
    CONSTRAINT fk_funcionario_equipe FOREIGN KEY (id_equipe) REFERENCES equipe (id_equipe)
);

-- Catálogo de serviços e custo da hora de mão de obra de cada um
CREATE TABLE tipo_servico (
    id_tipo_servico INTEGER       PRIMARY KEY,
    descricao       VARCHAR(60)   NOT NULL UNIQUE,
    custo_hora      NUMERIC(8,2)  NOT NULL CHECK (custo_hora > 0)
);

-- Pedidos de manutenção (vindos do cidadão ou da fiscalização)
CREATE TABLE solicitacao (
    id_solicitacao  INTEGER       PRIMARY KEY,
    id_espaco       INTEGER       NOT NULL,
    id_tipo_servico INTEGER       NOT NULL,
    data_abertura   DATE          NOT NULL,
    prioridade      VARCHAR(7)    NOT NULL
                    CHECK (prioridade IN ('BAIXA', 'MEDIA', 'ALTA', 'URGENTE')),
    status          VARCHAR(12)   NOT NULL DEFAULT 'ABERTA'
                    CHECK (status IN ('ABERTA', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA')),
    origem          VARCHAR(12)   NOT NULL
                    CHECK (origem IN ('TELEFONE', 'APLICATIVO', 'FISCALIZACAO', 'OUVIDORIA')),
    descricao       VARCHAR(200),
    CONSTRAINT fk_solicitacao_espaco FOREIGN KEY (id_espaco)       REFERENCES espaco_publico (id_espaco),
    CONSTRAINT fk_solicitacao_tipo   FOREIGN KEY (id_tipo_servico) REFERENCES tipo_servico (id_tipo_servico)
);

-- Ordem de serviço: execução de uma solicitação por uma equipe
-- data_conclusao e horas_trabalhadas ficam nulas enquanto a OS não termina
CREATE TABLE ordem_servico (
    id_os             INTEGER      PRIMARY KEY,
    id_solicitacao    INTEGER      NOT NULL UNIQUE,
    id_equipe         INTEGER      NOT NULL,
    data_inicio       DATE         NOT NULL,
    data_conclusao    DATE,
    horas_trabalhadas NUMERIC(5,1) CHECK (horas_trabalhadas >= 0),
    CONSTRAINT fk_os_solicitacao FOREIGN KEY (id_solicitacao) REFERENCES solicitacao (id_solicitacao),
    CONSTRAINT fk_os_equipe      FOREIGN KEY (id_equipe)      REFERENCES equipe (id_equipe),
    CONSTRAINT ck_os_datas       CHECK (data_conclusao IS NULL OR data_conclusao >= data_inicio)
);

-- Materiais de almoxarifado
CREATE TABLE material (
    id_material     INTEGER       PRIMARY KEY,
    nome            VARCHAR(60)   NOT NULL UNIQUE,
    unidade         VARCHAR(5)    NOT NULL,
    preco_unitario  NUMERIC(10,2) NOT NULL CHECK (preco_unitario > 0)
);

-- Materiais consumidos em cada ordem de serviço (N:N)
CREATE TABLE os_material (
    id_os        INTEGER      NOT NULL,
    id_material  INTEGER      NOT NULL,
    quantidade   NUMERIC(8,2) NOT NULL CHECK (quantidade > 0),
    CONSTRAINT pk_os_material  PRIMARY KEY (id_os, id_material),
    CONSTRAINT fk_osm_os       FOREIGN KEY (id_os)       REFERENCES ordem_servico (id_os),
    CONSTRAINT fk_osm_material FOREIGN KEY (id_material) REFERENCES material (id_material)
);

-- ---------------------------------------------------------------------
-- Segurança no Supabase
-- Tabelas do schema public ficam expostas pela API REST do projeto.
-- Ligar o RLS sem criar políticas bloqueia esse acesso externo e tira o
-- alerta do Security Advisor. O SQL Editor e o Table Editor continuam
-- funcionando normalmente, porque rodam como dono das tabelas.
-- ---------------------------------------------------------------------
ALTER TABLE bairro         ENABLE ROW LEVEL SECURITY;
ALTER TABLE espaco_publico ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipe         ENABLE ROW LEVEL SECURITY;
ALTER TABLE funcionario    ENABLE ROW LEVEL SECURITY;
ALTER TABLE tipo_servico   ENABLE ROW LEVEL SECURITY;
ALTER TABLE solicitacao    ENABLE ROW LEVEL SECURITY;
ALTER TABLE ordem_servico  ENABLE ROW LEVEL SECURITY;
ALTER TABLE material       ENABLE ROW LEVEL SECURITY;
ALTER TABLE os_material    ENABLE ROW LEVEL SECURITY;
