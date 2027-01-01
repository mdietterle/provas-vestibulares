# Prova de Banco de Dados: Consultas SQL

**Tema:** Zeladoria Municipal (manutenção de espaços públicos)

Cada questão tem 2 ou 3 variantes. **Você responde só a variante que corresponde à sua matrícula.** Por isso, a resposta do colega do lado provavelmente não serve para você.

## Regras

- Escreva **uma única instrução SELECT** para cada questão (subconsultas e WITH são permitidos).
- Use aliases legíveis nas colunas pedidas. Valores em reais devem ter 2 casas decimais.
- Abaixo de cada consulta, **cole o resultado** que ela devolveu no Supabase (as linhas da tabela de resultado).
- Se você responder uma variante que não é a sua, a questão vale no máximo metade.

## Como descobrir as suas variantes

Use os **três últimos dígitos** da sua matrícula, ignorando traço e dígito verificador:

- **A** = último dígito
- **B** = penúltimo dígito
- **C** = antepenúltimo dígito

Exemplo: matrícula 2024**583**, então A = 3, B = 8, C = 5.

| Questão | Dígito usado | Variante 1 | Variante 2 | Variante 3 |
|---|---|---|---|---|
| 1 | A | A par | A ímpar | |
| 2 | B | B par | B ímpar | |
| 3 | A | A = 0, 3, 6 ou 9 | A = 1, 4 ou 7 | A = 2, 5 ou 8 |
| 4 | C | C par | C ímpar | |
| 5 | B | B = 0, 3, 6 ou 9 | B = 1, 4 ou 7 | B = 2, 5 ou 8 |
| 6 | A | A de 0 a 4 | A de 5 a 9 | |
| 7 | B | B de 0 a 4 | B de 5 a 9 | |
| 8 | A + B | A + B par | A + B ímpar | |
| 9 | A | A par | A ímpar | |
| 10 | B | B par | B ímpar | |

Zero conta como par. No exemplo (A = 3, B = 8, C = 5): Q1 = V2, Q2 = V1, Q3 = V1, Q4 = V2, Q5 = V3, Q6 = V1, Q7 = V2, Q8 = V2 (3 + 8 = 11), Q9 = V2, Q10 = V1.

**Comece o arquivo de respostas assim:**

```
Aluno: ______________________   Matrícula: __________
A = _  B = _  C = _
Variantes: Q1=_ Q2=_ Q3=_ Q4=_ Q5=_ Q6=_ Q7=_ Q8=_ Q9=_ Q10=_
```

## Preparando o banco no Supabase

1. No seu projeto, abra **SQL Editor** e clique em **New query**.
2. Cole o conteúdo de `01_ddl.sql` e clique em **Run**. Confirme o aviso de operação destrutiva (o script apaga e recria as tabelas).
3. Em uma nova query, cole o conteúdo de `02_inserts.sql` e clique em **Run**.
4. Confira em **Table Editor** se as 9 tabelas aparecem com dados.

O SQL Editor mostra só o resultado da última instrução. Se você tiver várias consultas na mesma aba, selecione a que quer testar e rode só a seleção (Ctrl/Cmd + Enter).

## Modelo de dados

```
bairro (id_bairro PK, nome, regiao [CENTRAL|NORTE|SUL|LESTE|OESTE])
espaco_publico (id_espaco PK, nome, tipo, area_m2, id_bairro FK -> bairro)
equipe (id_equipe PK, nome, turno)
funcionario (id_funcionario PK, nome, cargo, salario, data_admissao,
             id_equipe FK -> equipe, pode ser NULL)
tipo_servico (id_tipo_servico PK, descricao, custo_hora)
solicitacao (id_solicitacao PK, id_espaco FK, id_tipo_servico FK, data_abertura,
             prioridade [BAIXA|MEDIA|ALTA|URGENTE],
             status [ABERTA|EM_ANDAMENTO|CONCLUIDA|CANCELADA],
             origem [TELEFONE|APLICATIVO|FISCALIZACAO|OUVIDORIA], descricao)
ordem_servico (id_os PK, id_solicitacao FK UNIQUE, id_equipe FK, data_inicio,
               data_conclusao NULL enquanto a OS não termina,
               horas_trabalhadas NULL quando ainda não foram lançadas)
material (id_material PK, nome, unidade, preco_unitario)
os_material (id_os FK, id_material FK, quantidade)   PK = (id_os, id_material)
```

Relacionamentos: um bairro tem vários espaços; um espaço recebe várias solicitações; cada solicitação gera no máximo uma ordem de serviço (OS), executada por uma equipe; uma OS consome vários materiais.

---

## Nível fácil

### Questão 1 (0,5 ponto), JOIN

**Variante 1.** Liste as solicitações de origem **APLICATIVO** ou **OUVIDORIA**. Mostre o id da solicitação, a data de abertura, a origem, o nome do espaço público, o nome do bairro e a descrição do tipo de serviço. Ordene pela data de abertura.

**Variante 2.** Liste as solicitações abertas **entre 01/09/2026 e 31/10/2026** (inclusive). Mostre o id da solicitação, a data de abertura, o status, o nome do espaço público, a **região** do bairro e a descrição do tipo de serviço. Ordene pela data de abertura, da mais recente para a mais antiga.

### Questão 2 (0,5 ponto), GROUP BY

**Variante 1.** Para cada **região** de bairro, mostre a quantidade de espaços públicos e a área total em m². Ordene pela área total, da maior para a menor.

**Variante 2.** Para cada **cargo** de funcionário, mostre a quantidade de funcionários e a média salarial, com 2 casas decimais. Ordene da maior para a menor quantidade e, no empate, pelo cargo.

---

## Nível médio

### Questão 3 (1,0 ponto), LEFT JOIN e GROUP BY

**Variante 1.** Mostre **todos os tipos de serviço** e o total de solicitações de cada um. Tipos nunca solicitados devem aparecer com **0**. Ordene do maior para o menor total e, no empate, pela descrição.

**Variante 2.** Mostre **todas as equipes** e o total de ordens de serviço de cada uma. Equipes sem OS devem aparecer com **0**. Ordene do maior para o menor total e, no empate, pelo nome da equipe.

**Variante 3.** Mostre **todos os bairros**, a quantidade de espaços públicos e a área total de cada um. Bairros sem espaços devem aparecer com **0** nas duas colunas. Ordene da maior para a menor quantidade e, no empate, pelo nome do bairro.

### Questão 4 (1,0 ponto), LEFT JOIN e COALESCE

**Variante 1.** Liste todas as ordens de serviço com: id da OS, nome do espaço atendido, data de conclusão e horas trabalhadas.

- Quando a data de conclusão for nula, exiba o texto **'EM ANDAMENTO'**.
- Quando as horas trabalhadas forem nulas, exiba o texto **'NAO LANCADO'**.

Ordene pelo id da OS.

**Variante 2.** Liste **todas as solicitações** com: id da solicitação, data de abertura, status, id da ordem de serviço e nome da equipe responsável.

- Quando a solicitação não tiver OS, exiba o texto **'SEM OS'** no lugar do id da OS.
- Quando não houver equipe, exiba o texto **'SEM EQUIPE'**.

Ordene pelo id da solicitação.

### Questão 5 (1,0 ponto), CASE/WHEN e GROUP BY

**Variante 1.** Classifique os funcionários por faixa salarial:

| Salário | Faixa |
|---|---|
| até R$ 2.500,00 | FAIXA 1 |
| acima de R$ 2.500,00 até R$ 4.000,00 | FAIXA 2 |
| acima de R$ 4.000,00 | FAIXA 3 |

Mostre, para cada faixa, a quantidade de funcionários e a média salarial (2 casas decimais). Ordene pela média salarial, da menor para a maior.

**Variante 2.** Classifique as solicitações por grupo de atendimento:

| Prioridade | Grupo |
|---|---|
| URGENTE ou ALTA | IMEDIATO |
| MEDIA | PROGRAMADO |
| BAIXA | ROTINA |

Mostre, para cada grupo, a quantidade de solicitações e quantas delas estão concluídas. Ordene da maior para a menor quantidade e, no empate, pelo grupo.

**Variante 3.** Classifique as ordens de serviço pela duração, em dias, entre a data de início e a data de conclusão:

| Duração | Classificação |
|---|---|
| OS sem data de conclusão | EM ANDAMENTO |
| até 1 dia | RAPIDA |
| de 2 a 5 dias | NORMAL |
| mais de 5 dias | LONGA |

Mostre, para cada classificação, a quantidade de OS e o total de horas trabalhadas (nulos contam como 0). Ordene da maior para a menor quantidade e, no empate, pela classificação.

### Questão 6 (1,0 ponto), JOIN, GROUP BY e HAVING

**Variante 1.** Mostre os tipos de serviço com **pelo menos 3 solicitações concluídas** (status CONCLUIDA). Exiba a descrição, a quantidade de solicitações concluídas e o total de horas trabalhadas nas OS dessas solicitações. Ordene pela quantidade, da maior para a menor, e no empate pela descrição.

**Variante 2.** Mostre os bairros com **pelo menos 3 ordens de serviço concluídas** (data de conclusão preenchida). Exiba o nome do bairro, a quantidade de OS concluídas e o total de horas trabalhadas nelas. Ordene pela quantidade, da maior para a menor, e no empate pelo nome do bairro.

### Questão 7 (1,0 ponto), JOIN, GROUP BY e HAVING

**Variante 1.** Para cada **material**, calcule a quantidade total consumida em todas as OS e o custo total (soma de quantidade × preço unitário). Mostre apenas os materiais com custo total **acima de R$ 400,00**, do mais caro para o mais barato.

**Variante 2.** Para cada **bairro**, calcule o custo total de material das OS realizadas em espaços do bairro (soma de quantidade × preço unitário). Mostre apenas os bairros com custo **acima de R$ 500,00**, do mais caro para o mais barato.

---

## Nível difícil

### Questão 8 (1,0 ponto), JOIN, CASE/WHEN, GROUP BY e HAVING

Monte um painel com as colunas:

- nome do grupo (ver variante)
- total de solicitações
- concluídas (status CONCLUIDA)
- pendentes (status ABERTA ou EM_ANDAMENTO)
- canceladas (status CANCELADA)
- percentual concluído, com 1 casa decimal

Ordene pelo percentual concluído, do maior para o menor, e no empate pelo nome do grupo.

**Variante 1.** Um painel por **tipo de serviço** (descrição). Mostre apenas os tipos com **3 ou mais** solicitações.

**Variante 2.** Um painel por **origem** da solicitação. Mostre apenas as origens com **4 ou mais** solicitações.

### Questão 9 (1,5 ponto), LEFT JOIN, COALESCE, CASE/WHEN e GROUP BY

Mostre, para cada grupo da sua variante, **inclusive os que não têm nenhuma OS**:

- nome do grupo
- quantidade de ordens de serviço
- custo de mão de obra: soma de horas trabalhadas × custo por hora do tipo de serviço da solicitação
- custo de material: soma de quantidade × preço unitário dos materiais das OS
- custo total (mão de obra + material)
- faixa de custo, conforme a tabela da variante

Nenhum valor pode aparecer como nulo. Ordene pelo custo total, do maior para o menor.

> **Atenção:** uma OS pode consumir vários materiais. Verifique se sua consulta não está somando a mão de obra da mesma OS mais de uma vez.

**Variante 1.** Um grupo por **bairro** (todos os bairros).

| Custo total | Faixa |
|---|---|
| igual a 0 | SEM ATIVIDADE |
| menor que R$ 1.000,00 | BAIXO |
| de R$ 1.000,00 até menos de R$ 3.000,00 | MEDIO |
| R$ 3.000,00 ou mais | ALTO |

**Variante 2.** Um grupo por **tipo de serviço** (todos os tipos).

| Custo total | Faixa |
|---|---|
| igual a 0 | SEM ATIVIDADE |
| menor que R$ 1.500,00 | BAIXO |
| de R$ 1.500,00 até menos de R$ 2.500,00 | MEDIO |
| R$ 2.500,00 ou mais | ALTO |

### Questão 10 (1,5 ponto), CASE/WHEN, JOIN, GROUP BY e HAVING

Considere apenas as solicitações **concluídas**. O tempo de atendimento é o número de dias entre a data de abertura da solicitação e a data de conclusão da sua OS. A solicitação está **fora do prazo** quando o tempo de atendimento for **maior** que o prazo da sua prioridade (tabela da variante).

Para cada grupo da sua variante, mostre:

- nome do grupo
- quantidade de solicitações concluídas
- tempo médio de atendimento em dias, com 1 casa decimal
- quantidade de solicitações fora do prazo
- situação: **'CRITICO'** se **mais da metade** das solicitações concluídas estiver fora do prazo; caso contrário, **'ATENCAO'**

Mostre somente os grupos com **pelo menos uma** solicitação fora do prazo. Ordene pela quantidade fora do prazo (decrescente), depois pelo tempo médio (decrescente) e depois pelo nome do grupo.

**Variante 1.** Um grupo por **equipe** que executou a OS.

| Prioridade | Prazo (dias) |
|---|---|
| URGENTE | 1 |
| ALTA | 3 |
| MEDIA | 7 |
| BAIXA | 15 |

**Variante 2.** Um grupo por **bairro** do espaço atendido.

| Prioridade | Prazo (dias) |
|---|---|
| URGENTE | 2 |
| ALTA | 4 |
| MEDIA | 5 |
| BAIXA | 20 |

> Dica: em PostgreSQL, `data_final - data_inicial` devolve o número de dias.

---

**Total: 10,0 pontos.** Fácil: 1,0. Médio: 5,0. Difícil: 4,0.
