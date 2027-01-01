# Critérios de correção: Prova de SQL (Zeladoria)

A correção é feita lendo o comando SQL de cada resposta e comparando com o gabarito (`04_gabarito.sql`) e com os dados de `02_inserts.sql`. As consultas não são executadas. Soluções diferentes do gabarito valem nota cheia se produzirem o mesmo resultado no PostgreSQL.

## Pontuação por questão

| Q | Nível | Pontos |
|---|---|---|
| 1, 2 | Fácil | 0,5 |
| 3 a 8 | Médio / Difícil | 1,0 |
| 9, 10 | Difícil | 1,5 |

## Faixas de nota (percentual dos pontos da questão)

| Faixa | Quando aplicar |
|---|---|
| 100% | Produz o resultado esperado, com as colunas e a ordenação pedidas. |
| 75% a 90% | Lógica correta, com falha menor: ordenação ausente ou incompleta, coluna pedida faltando, arredondamento ou casas decimais diferentes do pedido, erro de sintaxe trivial (vírgula, alias, aspas) que não muda a lógica. |
| 50% | Acerta a estrutura principal, mas erra um ponto central da questão (ver "erros-chave" abaixo) e o resultado sai diferente. |
| 25% | Tentativa com parte relevante correta (junções certas, por exemplo), mas resultado muito distante do pedido. |
| 0% | Em branco, sem relação com o enunciado ou com erros que impedem entender a lógica. |

Descontos menores não se acumulam além da faixa de 75%. Cada erro de sintaxe trivial distinto (palavra-chave ou nome de coluna digitado errado, aspa faltando, vírgula decimal no lugar de ponto) desconta 10% da questão, até o limite de 25%. Aspas curvas (‘ ’) que podem ter vindo do editor de texto não são descontadas.

## Erros-chave por questão

- **Q1:** falta de JOIN com bairro ou tipo de serviço; filtro de prioridade errado (ex.: `prioridade = 'ALTA' OR 'URGENTE'`, `AND` em vez de `OR`/`IN`).
- **Q2:** agrupar por coluna errada; usar `COUNT` sem `GROUP BY`.
- **Q3:** `INNER JOIN` (some o bairro Recanto Verde); `COUNT(*)` em vez de `COUNT(s.id_solicitacao)` (Recanto Verde aparece com 1); só o primeiro JOIN como LEFT.
- **Q4:** não tratar os nulos com COALESCE (ou equivalente); `COALESCE(data_conclusao, 'EM ABERTO')` sem converter a data para texto gera erro de tipo no PostgreSQL: 75%.
- **Q5:** ordem dos WHEN invertida ou faixas trocadas; não agrupar pelo porte. Usar `< 1000` em vez de `<= 1000` não muda o resultado com estes dados (nenhuma área é exatamente 1.000 ou 10.000): desconto menor.
- **Q6:** filtrar "concluída" no HAVING ou não filtrar; usar `WHERE COUNT(*) >= 4`; limite `> 4` em vez de `>= 4`.
- **Q7:** não multiplicar quantidade × preço; filtrar com `WHERE` em vez de `HAVING`; `>= 300` em vez de `> 300` (não muda o resultado com estes dados, desconto menor).
- **Q8:** contagens por status sem agregação condicional; divisão inteira (percentual sai 0 ou inteiro truncado): 75%; pendentes contando só um dos dois status.
- **Q9:** INNER JOIN (some a Equipe Pintura); juntar `os_material` direto sem pré-agregar, o que soma a mão de obra várias vezes (erro-chave, 50%); falta de COALESCE deixando nulos; faixas do CASE erradas.
- **Q10:** prazo por prioridade errado ou ausente; não filtrar concluídas; comparar com `>=` em vez de `>` (não muda o resultado com estes dados, desconto menor); `HAVING` ausente; regra do CRITICO errada (ex.: `>=` metade).

## Formato da devolutiva

Para cada aluno: tabela com nota por questão, comentário curto explicando cada desconto e nota final de 0 a 10.
