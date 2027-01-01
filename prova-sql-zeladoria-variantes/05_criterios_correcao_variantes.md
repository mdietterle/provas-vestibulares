# Critérios de correção: Prova de SQL com variantes (Zeladoria)

A correção segue as mesmas regras da prova anterior: o SQL é lido e comparado com o gabarito (`04_gabarito_variantes.sql`). Soluções diferentes do gabarito valem nota cheia se produzirem o mesmo resultado no PostgreSQL.

## Passo 1: conferir as variantes do aluno

Pegue A, B e C da matrícula (último, penúltimo e antepenúltimo dígitos) e confira a linha "Variantes" que o aluno escreveu.

### Questões que dependem de A (Q1, Q3, Q6, Q9)

| A | Q1 | Q3 | Q6 | Q9 |
|---|---|---|---|---|
| 0 | V1 | V1 | V1 | V1 |
| 1 | V2 | V2 | V1 | V2 |
| 2 | V1 | V3 | V1 | V1 |
| 3 | V2 | V1 | V1 | V2 |
| 4 | V1 | V2 | V1 | V1 |
| 5 | V2 | V3 | V2 | V2 |
| 6 | V1 | V1 | V2 | V1 |
| 7 | V2 | V2 | V2 | V2 |
| 8 | V1 | V3 | V2 | V1 |
| 9 | V2 | V1 | V2 | V2 |

### Questões que dependem de B (Q2, Q5, Q7, Q10)

| B | Q2 | Q5 | Q7 | Q10 |
|---|---|---|---|---|
| 0 | V1 | V1 | V1 | V1 |
| 1 | V2 | V2 | V1 | V2 |
| 2 | V1 | V3 | V1 | V1 |
| 3 | V2 | V1 | V1 | V2 |
| 4 | V1 | V2 | V1 | V1 |
| 5 | V2 | V3 | V2 | V2 |
| 6 | V1 | V1 | V2 | V1 |
| 7 | V2 | V2 | V2 | V2 |
| 8 | V1 | V3 | V2 | V1 |
| 9 | V2 | V1 | V2 | V2 |

### Q4 e Q8

- **Q4:** C par = V1; C ímpar = V2.
- **Q8:** A + B par = V1; A + B ímpar = V2.

Os dígitos A e B, juntos, definem 100 combinações de prova. Dois alunos com A ou B diferentes têm pelo menos uma questão diferente. Na Q9 e na Q10 (as que mais pesam), a variante muda sempre que a paridade de A ou de B é diferente.

### Variante errada

Se o aluno resolveu uma variante que não é a dele, corrija pela variante que ele respondeu e limite a nota da questão a **50%**. Responder a variante do vizinho é justamente o caso que a prova quer evitar. Se for claramente um erro de conta honesto (o aluno escreveu os dígitos certos e errou só a tabela), você pode relevar.

### Resultado colado

O aluno cola as linhas que a consulta devolveu. Use isso para conferir rápido contra o gabarito. Se o resultado colado não bate com o próprio SQL, ou bate com o resultado de outra variante, vale olhar a entrega com mais cuidado. Falta do resultado não desconta pontos, a menos que você decida avisar isso aos alunos antes.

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
| 75% a 90% | Lógica correta, com falha menor: ordenação ausente ou incompleta, coluna pedida faltando, arredondamento ou casas decimais diferentes do pedido, erro de sintaxe trivial que não muda a lógica. |
| 50% | Acerta a estrutura principal, mas erra um ponto central da questão (ver "erros-chave") e o resultado sai diferente. |
| 25% | Tentativa com parte relevante correta, mas resultado muito distante do pedido. |
| 0% | Em branco, sem relação com o enunciado ou com erros que impedem entender a lógica. |

Descontos menores não se acumulam além da faixa de 75%. Cada erro de sintaxe trivial distinto desconta 10% da questão, até 25%. Aspas curvas (‘ ’) vindas do editor de texto não são descontadas. A falta de ROUND em valor em reais desconta 10%.

## Erros-chave por questão e variante

### Q1 (JOIN)
- **V1 e V2:** falta de JOIN com bairro ou tipo de serviço; filtro errado (`origem = 'APLICATIVO' OR 'OUVIDORIA'`, `AND` no lugar de `OR`/`IN`).
- **V2:** usar `>` e `<` em vez de `BETWEEN` ou de `>=`/`<=` deixa de fora 01/09 (solicitação 7) e 31/10 não tem solicitação: resultado com 11 linhas em vez de 12.

### Q2 (GROUP BY)
- **V1:** agrupar pelo nome do bairro em vez da região.
- **V2:** média sem ROUND: desconto menor.

### Q3 (LEFT JOIN)
Nas três variantes, o ponto central é o grupo sem nenhum registro aparecer com 0.
- `INNER JOIN` faz sumir Reparo de calçada (V1), Equipe Pintura (V2) ou Recanto Verde (V3): 50%.
- `COUNT(*)` no lugar de `COUNT(coluna da direita)` faz o grupo vazio aparecer com 1: 50%.
- **V3:** `SUM(area_m2)` sem COALESCE deixa a área de Recanto Verde nula: desconto menor (o enunciado pede 0).

### Q4 (LEFT JOIN e COALESCE)
- **V1:** `COALESCE(horas_trabalhadas, 'NAO LANCADO')` ou `COALESCE(data_conclusao, 'EM ANDAMENTO')` sem converter para texto dá erro de tipo no PostgreSQL: 75% (mesma regra da prova anterior).
- **V2:** `INNER JOIN` com ordem_servico some com as solicitações 13, 14, 18 e 20: 50%. `COALESCE(os.id_os, 'SEM OS')` sem conversão: 75%.

### Q5 (CASE/WHEN)
- **V1:** limites trocados (`< 2500` em vez de `<= 2500` não muda o resultado com estes dados: desconto menor).
- **V2:** `concluidas` com `COUNT(*)` em vez de contagem condicional: 50%.
- **V3:** o `WHEN data_conclusao IS NULL` precisa vir antes dos outros. Se vier depois (ou não existir), as 2 OS em andamento caem no ELSE e LONGA aparece com 5: 50%. Total de horas sem COALESCE: as horas de EM ANDAMENTO saem 3.0 mesmo assim (SUM ignora nulos), sem desconto.

### Q6 (WHERE × HAVING)
- Filtrar a conclusão no HAVING, não filtrar ou usar `WHERE COUNT(*) >= 3`: 50%.
- **V1:** sem o filtro de status, Roçada e capina aparece como linha a mais (3 OS, só 2 delas de solicitações concluídas).
- **V2:** limite `> 3` em vez de `>= 3` faz sumir Vila Nova: 75%.

### Q7 (JOIN, GROUP BY e HAVING)
- Não multiplicar quantidade × preço; filtrar com `WHERE` em vez de `HAVING`: 50%.
- **V2:** a junção passa por 6 tabelas; errar o caminho (por exemplo, juntar `os_material` direto com `solicitacao`) é erro-chave.

### Q8 (painel)
- Contagens sem agregação condicional: 50%.
- Divisão inteira (percentual sai 0 ou inteiro truncado): 75%.
- Pendentes contando só um dos dois status: 75%.
- **V1:** o empate em 100,0% (Limpeza e Troca de lâmpada) precisa do desempate pela descrição.

### Q9 (fan-out)
- **Juntar `os_material` direto, sem somar o material por OS antes:** cada OS aparece uma vez por material e a mão de obra é somada várias vezes. Erro-chave, 50%. Valores errados que denunciam esse erro:
  - V1: mão de obra de Centro 4010,00 (certo: 2275,00); Jardim das Flores 4585,00 (certo: 1812,50); quantidade de OS de Centro 8 (certo: 5).
  - V2: mão de obra de Roçada e capina 4080,00 (certo: 1560,00); Poda de árvores 2550,00 (certo: 1275,00).
- `INNER JOIN` faz sumir Recanto Verde (V1) ou Reparo de calçada (V2): 50%.
- **V1:** Recanto Verde não tem espaço público, então a corrente toda precisa ser LEFT JOIN (`bairro → espaco_publico → solicitacao → ordem_servico`).
- Falta de COALESCE deixando nulos; faixas do CASE erradas: 75%.

### Q10 (prazos)
- Prazo errado ou ausente; não filtrar concluídas: 50%.
- **Regra do CRITICO com `>=` metade:** as duas variantes têm um grupo com exatamente metade fora do prazo (V1: Equipe Limpeza Urbana, 2 de 4; V2: Jardim das Flores, 2 de 4). Com `>=`, esse grupo vira CRITICO, e o certo é ATENCAO: 75%.
- Comparar com `>=` em vez de `>` no prazo:
  - **V1:** as solicitações 5 e 17 (URGENTE, 1 dia, prazo 1) passam a contar como fora do prazo. A Equipe Verde vai para 3 fora (e vira CRITICO) e a Equipe Iluminação vai para 2: resultado diferente, 50%.
  - **V2:** nenhuma solicitação fica exatamente no limite, então o resultado não muda: desconto menor (mesma regra da prova anterior).
- HAVING ausente (aparecem grupos com 0 fora do prazo): 75%.

## Formato da devolutiva

Para cada aluno: variantes conferidas, tabela com a nota por questão, comentário curto explicando cada desconto e nota final de 0 a 10.
