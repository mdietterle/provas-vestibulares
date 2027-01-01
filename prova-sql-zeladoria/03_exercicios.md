# Prova de Banco de Dados: Consultas SQL

**Tema:** Zeladoria Municipal (manutenção de espaços públicos)

Escreva **uma única instrução SELECT** para cada questão. Use aliases legíveis nas colunas pedidas. Valores em reais devem ter 2 casas decimais.

## Preparando o banco no Supabase

1. No seu projeto, abra **SQL Editor** e clique em **New query**.
2. Cole o conteúdo de `01_ddl.sql` e clique em **Run**. Confirme o aviso de operação destrutiva (o script apaga e recria as tabelas).
3. Em uma nova query, cole o conteúdo de `02_inserts.sql` e clique em **Run**.
4. Confira em **Table Editor** se as 9 tabelas aparecem com dados.

O SQL Editor mostra só o resultado da última instrução. Se você tiver várias consultas na mesma aba, selecione a que quer testar e rode só a seleção (Ctrl/Cmd + Enter).

## Modelo de dados

```
bairro (id_bairro PK, nome, regiao)
espaco_publico (id_espaco PK, nome, tipo, area_m2, id_bairro FK -> bairro)
equipe (id_equipe PK, nome, turno)
funcionario (id_funcionario PK, nome, cargo, salario, data_admissao, id_equipe FK -> equipe, pode ser NULL)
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

Liste as solicitações de prioridade **ALTA** ou **URGENTE**. Mostre o id da solicitação, a data de abertura, a prioridade, o nome do espaço público, o nome do bairro e a descrição do tipo de serviço. Ordene pela data de abertura.

### Questão 2 (0,5 ponto), GROUP BY

Para cada **tipo** de espaço público, mostre a quantidade de espaços e a área total em m². Ordene da maior para a menor quantidade e, no empate, pelo tipo.

---

## Nível médio

### Questão 3 (1,0 ponto), LEFT JOIN e GROUP BY

Mostre **todos os bairros** e o total de solicitações registradas em espaços de cada um. Bairros sem nenhuma solicitação devem aparecer com **0**. Ordene do maior para o menor total e, no empate, pelo nome do bairro.

### Questão 4 (1,0 ponto), COALESCE

Liste todas as ordens de serviço com: id da OS, nome da equipe, nome do espaço atendido, data de início, data de conclusão e horas trabalhadas.

- Quando a data de conclusão for nula, exiba o texto **'EM ABERTO'**.
- Quando as horas trabalhadas forem nulas, exiba **0**.

Ordene pelo id da OS.

### Questão 5 (1,0 ponto), CASE/WHEN e GROUP BY

Classifique os espaços públicos por porte, de acordo com a área:

| Área (m²) | Porte |
|---|---|
| até 1.000 | PEQUENO |
| acima de 1.000 até 10.000 | MEDIO |
| acima de 10.000 | GRANDE |

Mostre, para cada porte, a quantidade de espaços e a área total. Ordene pela área total, da menor para a maior.

### Questão 6 (1,0 ponto), JOIN, GROUP BY e HAVING

Mostre as equipes que têm **pelo menos 4 ordens de serviço concluídas** (data de conclusão preenchida). Exiba o nome da equipe, a quantidade de OS concluídas e o total de horas trabalhadas nelas. Ordene pela quantidade, da maior para a menor, e no empate pelo nome da equipe.

### Questão 7 (1,0 ponto), JOIN, GROUP BY e HAVING

Calcule o **custo de material** de cada ordem de serviço (soma de quantidade × preço unitário). Exiba o id da OS, o nome do espaço atendido e o custo. Mostre apenas as OS com custo de material **acima de R$ 300,00**, da mais cara para a mais barata.

---

## Nível difícil

### Questão 8 (1,0 ponto), JOIN, CASE/WHEN, GROUP BY e HAVING

Monte um painel por bairro com as colunas:

- nome do bairro
- total de solicitações
- concluídas (status CONCLUIDA)
- pendentes (status ABERTA ou EM_ANDAMENTO)
- canceladas (status CANCELADA)
- percentual concluído, com 1 casa decimal

Mostre apenas os bairros com **4 ou mais solicitações**. Ordene pelo percentual concluído, do maior para o menor, e no empate pelo nome do bairro.

### Questão 9 (1,5 ponto), LEFT JOIN, COALESCE, CASE/WHEN e GROUP BY

Para **todas as equipes**, inclusive as que nunca receberam OS, mostre:

- nome da equipe
- quantidade de ordens de serviço
- custo de mão de obra: soma de horas trabalhadas × custo por hora do tipo de serviço da solicitação
- custo de material: soma de quantidade × preço unitário dos materiais das OS da equipe
- custo total (mão de obra + material)
- faixa de custo, conforme a tabela abaixo

| Custo total | Faixa |
|---|---|
| igual a 0 | SEM ATIVIDADE |
| menor que R$ 2.000,00 | BAIXO |
| de R$ 2.000,00 até menos de R$ 3.500,00 | MEDIO |
| R$ 3.500,00 ou mais | ALTO |

Nenhum valor pode aparecer como nulo. Ordene pelo custo total, do maior para o menor.

> **Atenção:** uma OS pode consumir vários materiais. Verifique se sua consulta não está somando a mão de obra da mesma OS mais de uma vez.

### Questão 10 (1,5 ponto), CASE/WHEN, JOIN, GROUP BY e HAVING

O prazo de atendimento de uma solicitação depende da prioridade:

| Prioridade | Prazo (dias) |
|---|---|
| URGENTE | 2 |
| ALTA | 5 |
| MEDIA | 10 |
| BAIXA | 20 |

Considere apenas as solicitações **concluídas**. O tempo de atendimento é o número de dias entre a data de abertura da solicitação e a data de conclusão da sua OS. A solicitação está **fora do prazo** quando o tempo de atendimento for maior que o prazo.

Para cada tipo de serviço, mostre:

- descrição do tipo de serviço
- quantidade de solicitações concluídas
- tempo médio de atendimento em dias, com 1 casa decimal
- quantidade de solicitações fora do prazo
- situação: **'CRITICO'** se mais da metade das solicitações concluídas estiver fora do prazo; caso contrário, **'ATENCAO'**

Mostre somente os tipos de serviço com **pelo menos uma** solicitação fora do prazo. Ordene pela quantidade fora do prazo (decrescente), depois pelo tempo médio (decrescente) e depois pela descrição.

> Dica: em PostgreSQL, `data_final - data_inicial` devolve o número de dias. Em MySQL, use `DATEDIFF(data_final, data_inicial)`.

---

**Total: 10,0 pontos.** Fácil: 1,0. Médio: 5,0. Difícil: 4,0.
