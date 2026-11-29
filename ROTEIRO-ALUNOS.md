# Roteiro do Dia D — apresentação para o 9º ano

**Duração total:** cerca de 12 minutos. **Equipe:** 5 alunos. Abram o site em tela cheia (F11) e rolem de seção em seção. Ensaiem pelo menos uma vez e usem as próprias palavras: as falas abaixo são só um ponto de partida.

| # | Aluno | Tempo | Seção do site | O que mostrar |
|---|-------|-------|---------------|---------------|
| 0 | Quem abre (qualquer um) | 1 min | Início + "O que o curso oferece" | O topo, as logos, a rosquinha de cartões (arrastem com o mouse!), a seção **Plataforma da Seduc** (bibliotecavirtual.seduc.pi.gov.br) e as **matérias do 1º ano** (cards dentro da pasta: passem o mouse e cliquem). |
| 1 | VS Code | 3 min | "Como foi feito" → passos **1 Pasta** e **2 Arquivos** + VS Code de verdade | Criar a pasta e os três arquivos. Demo ao vivo com 3 edições (veja abaixo). |
| 2 | HTML | 2 min | passo **2** (index.html) | O esqueleto da página, tag por tag. |
| 3 | CSS | 2 min | passo **3 Variáveis** (style.css) | A variável `--cor` e o `var(--cor)`: mudar uma vez, muda tudo. |
| 4 | JavaScript e Python | 2 min | passo **3** (script.js) + **Laboratório ao vivo** | A variável `cliques` que muda. No Laboratório: guardar `nome = "Ana"` em Python e mostrar (saída e memória). |
| 5 | Juntar, No ar e Métodos ágeis | 2 min | passos **4 Juntar tudo** e **5 No ar** + bloco "Por que os métodos ágeis importam" | Clicar no botão do navegador, o link do GitHub Pages e o ciclo ágil animado. |

Fechamento (30 s, qualquer um): seção **Feedback** (QR code), pedindo que a plateia escaneie e responda. Se sobrar tempo, o **Quiz** de métodos ágeis (5 perguntas). Dica: o botão **▶ Tocar passo a passo** faz a simulação do VS Code rodar sozinha.

---

## Falas (3 a 4 linhas cada)

**Aluno 1 — VS Code (demo ao vivo)**
> "Tudo começa no VS Code. Ele é uma **oficina**: tem a bancada e as ferramentas para montar um sistema. Primeiro criamos uma **pasta** e dentro dela os arquivos. Agora olha: eu mudo a cor, salvo, e o site muda na hora. Quem escreve é o VS Code, quem executa é o navegador."

Três edições para a demo (VS Code de verdade, com Live Server):
1. Em `style.css`, mude `--roxo-600` no `:root` (o roxo principal muda no site todo).
2. Em `index.html`, mude o texto do `<h1 id="t-hero">` ou a frase `.hero-frase`.
3. Em `style.css`, mude a duração de uma animação (por exemplo `6s` do `logo3d` em `.logo-badge`, para `2s`: a logo balança mais rápido).

**Aluno 2 — HTML**
> "O HTML é o **esqueleto** do corpo: sem ossos nada fica de pé. Cada pedaço da página é uma 'tag': `<h1>` é um título, `<p>` é um parágrafo, `<button>` é um botão. Este botão que vocês veem na tela foi feito só com essas peças."

**Aluno 3 — CSS**
> "O CSS é a **roupa** da página: cores, tamanhos e bordas. Aqui criamos uma **variável**: `--cor`, uma caixinha com etiqueta que guarda o roxo. Todo lugar que usa `var(--cor)` pega o valor dela. Se eu trocar a cor numa linha só, o site inteiro muda."

**Aluno 4 — JavaScript e Python**
> "O JavaScript é o **cérebro**: pensa, decide e manda o corpo agir. A variável `cliques` guarda um número que muda a cada clique. No Python é parecido: `nome = "Ana"` guarda um texto. No Laboratório eu escrevo isso, aperto Executar e vocês veem a variável na memória."

**Aluno 5 — Juntar, No ar e Métodos ágeis**
> "O index.html chama o CSS e o JavaScript, e o navegador junta tudo: é um **quebra-cabeça**. Para chegar até vocês usamos uma **pizzaria**: a cozinha é o meu computador, o GitHub guarda a receita e o GitHub Pages entrega em casa. E para não virar bagunça usamos **métodos ágeis**: lista de tarefas (backlog), ciclos curtos (sprints), conversa diária (daily) e feedback de vocês."

---

## Fechamento (qualquer aluno, 30 s)

> "Isso foi o curso de Desenvolvimento de Sistemas do João Clímaco. Agora é a vez de vocês: apontem a câmera do celular para este **QR code** e respondam o formulário. São três perguntinhas: se querem entrar no curso, se gostaram da apresentação e como ficou a decoração da sala. Vale muito a opinião de vocês!"

Deixem a seção **Feedback** (`#feedback`) na tela por uns 30 segundos. Antes do Dia D, confiram em `script.js` se `FORM_URL` já tem o link do Google Forms (senão o site mostra "Defina FORM_URL no script.js") e testem o QR com um celular.

## Se perguntarem: "Vocês escreveram tudo?"

> "Usamos inteligência artificial como **apoio**, como uma calculadora ou um professor particular: ela ajudou a montar a primeira versão e a acelerar o trabalho. Mas nós sabemos explicar cada parte (HTML, CSS, JavaScript e como o site vai para o ar) e conseguimos mudar sozinhos cores, textos e animações, como vocês viram ao vivo. Aprender a usar IA entendendo o que ela entrega faz parte do curso."

*Só digam isso se for verdade para o grupo. Antes do Dia D, cada aluno deve treinar mudar uma coisa sem ajuda.*

## Checklist antes de começar
- [ ] Site aberto em tela cheia, internet não é necessária (o site funciona offline).
- [ ] VS Code aberto na pasta do projeto, com o Live Server funcionando (só para a demo).
- [ ] Cada aluno sabe qual seção é a sua e treinou a edição ao vivo.
- [ ] Plano B: se o VS Code travar, usem a simulação da seção "Como foi feito" (botão ▶ Tocar passo a passo) e façam as edições no GitHub (botão de lápis).
