# Análise de semelhança entre as respostas: Prova de SQL (Zeladoria)

49 entregas comparadas, questão por questão, todos os pares de alunos (1.176 pares).

## Como foi feito

1. Cada entrega foi separada nas 10 consultas. A questão foi identificada pelo conteúdo (por exemplo, `'SEM ATIVIDADE'` indica Q9), não pela numeração do aluno.
2. Antes de comparar, foram removidos comentários e diferenças de maiúsculas/minúsculas, espaços, quebras de linha e aspas curvas.
3. Para cada par de alunos e cada questão, foi calculada a **semelhança literal** (0 a 1, sobre a sequência de palavras do SQL). 1,00 significa texto idêntico depois da normalização.
4. Também foi calculada a **semelhança estrutural**, que troca todo alias e nome de coluna inventado pelo aluno por um marcador genérico. Ela pega quem copiou e só renomeou os aliases.

### Como ler os números

As questões fáceis e médias têm poucas formas naturais de serem escritas, então muitas respostas saem iguais sem que haja cópia. A mediana de semelhança entre dois alunos quaisquer foi:

| Questão | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | **Q9** | **Q10** |
|---|---|---|---|---|---|---|---|---|---|---|
| Mediana entre pares | 0,84 | 0,88 | 0,89 | 0,83 | 0,80 | 0,80 | 0,75 | 0,89 | **0,49** | **0,50** |

Nas Q9 e Q10 cada aluno escreve de um jeito (mediana de 0,5). **Coincidência nelas é o indício mais forte.** Respostas iguais em Q5, Q6 ou Q8 sozinhas não indicam nada: dezenas de alunos chegaram ao mesmo texto.

Semelhança alta não prova cola. Ela pode vir de material de estudo em comum, de estudar em grupo ou do uso de IA. O relatório só aponta onde vale a pena olhar.

---

## Nível 1: prova inteira idêntica

As dez respostas são iguais, ou quase todas, incluindo Q9 e Q10.

### Grupo A: Samuel Magalhães Marques e Wilson de Morais

| | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Samuel × Wilson | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 |

A prova é idêntica nas 10 questões, inclusive nos mesmos erros: falta de ROUND na Q7 e na Q9. Os dois tiraram 9,75.

### Grupo B: Matheus Knis, Victor Gabriel Garbin do Nascimento e Natheus Oliveira

| | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Matheus × Victor | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 |
| Matheus × Natheus | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 0,99 |
| Victor × Natheus | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 0,99 |

A prova é idêntica. A única diferença é a Q10 de Natheus, que tem um `- 1` a mais no HAVING. Foi justamente o que lhe custou 0,15 ponto.

### Grupo C: Yuri Nunes, Emanoel Alves Nazario, Yago Hanniel Kalinke da Silva e Gabriel Arendartchuk Flôr

| | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Yuri × Emanoel | 0,98 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | (*) | 1,00 | 1,00 |
| Yuri × Yago | 0,86 | 1,00 | 0,93 | 0,97 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 | 1,00 |
| Emanoel × Yago | 0,84 | 1,00 | 0,93 | 0,97 | 1,00 | 1,00 | 1,00 | (*) | 1,00 | 1,00 |
| Yuri × Gabriel A. | 0,98 | 1,00 | 1,00 | 1,00 | 0,98 | 1,00 | 1,00 | 0,98 | 0,98 | 1,00 |
| Emanoel × Gabriel A. | 0,96 | 1,00 | 1,00 | 1,00 | 0,98 | 1,00 | 1,00 | (*) | 0,98 | 1,00 |
| Yago × Gabriel A. | 0,84 | 1,00 | 0,93 | 0,97 | 0,98 | 1,00 | 1,00 | 0,98 | 0,98 | 1,00 |

(*) Na Q8, Emanoel entregou a consulta sem a linha do SELECT. Por isso não foi possível comparar.

- **Yuri e Emanoel** têm provas idênticas.
- **Gabriel Arendartchuk** tem o mesmo texto, com erros de digitação espalhados (os mesmos que lhe custaram pontos em Q1, Q5, Q8 e Q9).
- **Yago** tem Q2 e Q5 a Q10 idênticas às de Yuri e Emanoel. Q1, Q3 e Q4 estão um pouco diferentes, e é na Q3 que está o erro de junção (`ep.id_bairro`) que só ele tem.

> **Correção de uma observação anterior:** quando corrigi o Yago, apontei semelhança com o grupo de João Rodrigues. A comparação completa mostra que ele pertence a este grupo C: a Q9 e a Q10 dele são idênticas, palavra por palavra, às de Yuri e Emanoel.

---

## Nível 2: Q9 e/ou Q10 idênticas

### Beatrice Fischer e Gabriele Maria Freiberger

| | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Beatrice × Gabriele | 0,66 | 1,00 | 0,80 | 0,83 | 1,00 | 0,85 | 0,65 | 0,89 | **1,00** | **1,00** |

A Q9 e a Q10 são idênticas. A única diferença é que Beatrice escreve as palavras-chave em maiúsculas e Gabriele em minúsculas. As demais questões são diferentes.

### Vinicius Vieira Murara e João Rodrigues

| | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Vinicius × João R. | 1,00 | 0,95 | 0,97 | 0,96 | 1,00 | 0,91 | 1,00 | 0,99 | **1,00** | 0,97 |

A Q9 é idêntica. As únicas diferenças são maiúsculas/minúsculas e um alias (`custo_mao_obra` × `custo_mao_de_obra`). Q1, Q5 e Q7 também são iguais, e a Q10 tem a mesma estrutura. É o par mais semelhante fora dos grupos do Nível 1.

---

## Nível 3: mesma estrutura na Q9/Q10, com aliases renomeados

Aqui o texto difere, mas a semelhança estrutural é de 0,94 a 1,00 na Q9 e/ou Q10. Normalmente isso significa a mesma consulta com aliases trocados.

| Par | Q9 literal / estrutural | Q10 literal / estrutural | Outras questões iguais (≥ 0,98) |
|---|---|---|---|
| João Rodrigues × João Pedro Scheid | 0,95 / **1,00** | 0,95 / **0,99** | nenhuma; aliases trocados em quase todas |
| João Rodrigues × Italo Silva | 0,93 / 0,97 | 0,90 / 0,94 | Q3 |
| João Pedro Scheid × Italo Silva | 0,89 / 0,97 | 0,88 / 0,94 | nenhuma |
| Djalma Leandro × Giovanna Lopes Pontes | 0,91 / **0,99** | 0,95 / **0,97** | Q3, Q6, Q8 |
| Karina Teresa Medeiros × Lucas Veiga | 0,96 / 0,97 | diferente | Q1, Q3, Q6, Q8 |
| Lucas Martins × Pedro Eduardo Taquegami | diferente | 0,97 / 0,97 | Q3, Q5, Q8 |
| Beatrice / Gabriele × Giovanna Lopes Pontes | diferente | 0,97 / **1,00** | Beatrice × Giovanna: Q3, Q4, Q5, Q7, Q8 |
| Felipe Formigari × Lucas Martins | diferente | 0,95 / 0,97 | nenhuma |
| Henrique Silva × Rafael Souza | diferente | 0,95 / 0,96 | nenhuma |

Destaques:
- **João Rodrigues × João Pedro Scheid:** na Q9 a estrutura é 100% igual. Só mudam os aliases (`e`/`t` × `ep`/`ts`) e alguns nomes de coluna (`qtd_*`).
- **Djalma × Giovanna:** a Q9 é a mesma consulta com a subconsulta renomeada (`mat`/`custo` × `cm`/`custo_material`) e o alias externo trocado (`c` × `t`).
- **Karina × Lucas Veiga:** a Q9 é praticamente igual. Karina só acrescentou um COALESCE dentro do SUM e usa `qtd_os` em vez de `quantidade_os`.

---

## Nível 4: várias questões iguais, mas Q9/Q10 diferentes

Muitas respostas iguais nas questões fáceis e médias, com Q9 e Q10 escritas de forma independente. É um indício fraco: pode ser estudo em conjunto.

| Par | Questões iguais (≥ 0,98) |
|---|---|
| Pedro Branco × Gabriel Formigari | Q1, Q2, Q3, Q4, Q6 (Q9 0,76; Q10 0,46) |
| Gabriel Formigari × Lucas Martins | Q1, Q2, Q4, Q7 (Q10 0,88) |
| Luana Nichelati × André Felipe Witt | Q1, Q2, Q4, Q5, Q7 (Q9 0,55; Q10 0,77) |
| Fernando Kniss × Rafael Souza | Q2, Q5, Q7 (Q9 0,31) |
| Saymon Castro × Beatrice Fischer | Q3, Q4 (Q10 estrutural 0,96) |
| Brenda Aline Kobroski × Djalma Leandro | Q1, Q2, Q3 (Q9 0,59) |

---

## Sem semelhança relevante

Não houve coincidência acima do esperado com nenhum outro aluno para:
- Tiago Gabriel Heiler
- Brenda Schlosser Peters
- Raul Schmitz
- Pedro Augusto Wilhelm
- Sean Tierry Alves
- Gustavo Hreczuck
- Eduardo Manske
- Lucas Ramos da Rocha
- Gustao Souza
- Carlos Alberto Ramos da Silva
- Fabricio Silva
- Lucas de Carvalho Ziele
- Miguel Vasconcelos de Oliveira
- Igor Caciatori
- Gabriel Medeiros
- Samantha Urbanski Mello
- Leonardo Marquardt

Os comentários que fiz durante a correção sobre Lucas Ramos da Rocha, Carlos Alberto e Lucas Veiga se basearam em nomes de colunas e em comentários parecidos, como o texto explicando a Q9. Na comparação do SQL, as Q9 e Q10 deles não coincidem com as de outros alunos acima do esperado (máximo de 0,92 para Carlos × João Rodrigues na Q9). Ficam como indício fraco, não como cópia.

João Victor Fernandes de Oliveira entregou só Q1 a Q6, e essas questões são do tipo que todos escrevem igual.

---

## Arquivo de apoio

[semelhanca_pares.csv](semelhanca_pares.csv) traz os 53 pares que têm Q9 ou Q10 com semelhança ≥ 0,95 ou pelo menos 5 questões iguais. A planilha mostra a semelhança literal de cada questão (Q1 a Q10) e a contagem de questões iguais.
