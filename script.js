/* =========================================================
   script.js — o "cérebro" do site
   Cada bloco é marcado com um comentário em português.
   ========================================================= */

/* ---------- CONFIGURAÇÃO: link do formulário de feedback ----------
   Cole aqui o link do Google Forms. O QR code do site é gerado a partir dele. */
const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLScOZWsiPUk3qXxbPf27ZPb2S7vDvaQe7y80R87TJ7_f7E7gng/viewform";

/* ---------- 0. PREPARAÇÃO ---------- */
// avisa o CSS que o JavaScript está funcionando (ativa o efeito reveal)
document.documentElement.classList.add("js");

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------- 1. REALCE DE SINTAXE (feito à mão, sem biblioteca) ----------
   Cada linguagem tem uma lista de regras: [padrão, classe de cor].
   O primeiro padrão que combinar naquele ponto do texto vence. */
const REGRAS = {
  html: [
    ["<!--[\\s\\S]*?-->", "comment"],
    ["<\\/?[\\w!-]+", "tag"],
    ["\\s[\\w-]+(?==)", "attr"],
    ['"[^"]*"', "string"],
    ["\\/?>", "bracket"],
  ],
  css: [
    ["\\/\\*[\\s\\S]*?\\*\\/", "comment"],
    ["[^{}\\n;]+(?=\\s*\\{)", "selector"],
    ["[\\w-]+(?=\\s*:)", "prop"],
    ["#[0-9a-fA-F]{3,8}\\b|-?\\d+(?:\\.\\d+)?(?:px|rem|em|s|%|vh|deg)?", "value"],
  ],
  js: [
    ["\\/\\/[^\\n]*", "comment"],
    ["\"[^\"\\n]*\"|'[^'\\n]*'|`[^`]*`", "string"],
    ["\\b(?:const|let|var|function|return|if|else|for|while|new|true|false|null|class|of|in)\\b", "keyword"],
    ["\\b\\d+(?:\\.\\d+)?\\b", "number"],
    ["\\b[A-Za-z_$][\\w$]*(?=\\()", "func"],
  ],
  py: [
    ["#[^\\n]*", "comment"],
    ["\"[^\"\\n]*\"|'[^'\\n]*'", "string"],
    ["\\b(?:for|in|range|def|if|elif|else|while|return|import|and|or|not|True|False|None)\\b", "keyword"],
    ["\\b\\d+\\b", "number"],
    ["\\b[A-Za-z_]\\w*(?=\\()", "func"],
  ],
  sh: [
    ["#[^\\n]*", "comment"],
    ["\"[^\"\\n]*\"", "string"],
    ["\\bgit\\b", "keyword"],
    ["\\b(?:add|commit|push|init|status|clone)\\b", "func"],
  ],
  sql: [
    ["\\b(?:SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|DELETE|AND|OR|CREATE|TABLE|INT|VARCHAR|DATE|PRIMARY|KEY|ORDER|BY)\\b", "keyword"],
    ["'[^']*'", "string"],
    ["\\b\\d+\\b", "number"],
  ],
};
REGRAS.md = []; REGRAS.gitignore = [];

// transforma texto puro em HTML com <span class="tk-...">
function realcar(codigo, lang) {
  const regras = REGRAS[lang];
  if (!regras || !regras.length) return esc(codigo);
  const re = new RegExp(regras.map((r) => "(" + r[0] + ")").join("|"), "g");
  let saida = "", fim = 0, m;
  while ((m = re.exec(codigo))) {
    if (m[0] === "") { re.lastIndex++; continue; }
    saida += esc(codigo.slice(fim, m.index));
    const qual = m.slice(1).findIndex((g) => g !== undefined);
    saida += `<span class="tk-${regras[qual][1]}">${esc(m[0])}</span>`;
    fim = re.lastIndex;
  }
  return saida + esc(codigo.slice(fim));
}

/* ---------- 2. CONTADOR ANIMADO ----------
   Esta função aparece na aba "JS" do site: o código mostrado é ESTE! */
function animarContador(el, alvo, duracao = 1500) {
  // Anima o número de 0 até o alvo
  const inicio = performance.now();
  function passo(agora) {
    const t = Math.min((agora - inicio) / duracao, 1);
    el.textContent = Math.round(alvo * t);
    if (t < 1) requestAnimationFrame(passo);
  }
  requestAnimationFrame(passo);
}

/* ---------- 3. REALCE DOS TRECHOS DE CÓDIGO ---------- */
// pinta todos os blocos de código marcados com data-lang
$$("code[data-lang]").forEach((c) => { c.innerHTML = realcar(c.textContent, c.dataset.lang); });

/* ---------- 4. REVEAL AO ROLAR (IntersectionObserver) ---------- */
const obsReveal = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visivel"); obsReveal.unobserve(e.target); }
  });
}, { threshold: 0.15 });
$$(".reveal").forEach((el) => obsReveal.observe(el));

/* ---------- 5. CONTADORES: começam quando aparecem na tela ---------- */
const obsContador = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (!e.isIntersecting) return;
    const alvo = +e.target.dataset.alvo;
    if (reduzir) e.target.textContent = alvo; else animarContador(e.target, alvo);
    obsContador.unobserve(e.target);
  });
}, { threshold: 0.6 });
$$(".contador strong").forEach((el) => obsContador.observe(el));

/* ---------- 6. DIGITAÇÃO NO HERO ---------- */
(function digitacao() {
  const alvo = $("#digitando");
  const palavras = ["programas em Python", "projetos em equipe", "bancos de dados", "o seu futuro"];
  if (reduzir) return; // sem movimento: deixa a primeira palavra parada
  let p = 0, c = 0, apagando = false;
  function ciclo() {
    const palavra = palavras[p];
    c += apagando ? -1 : 1;
    alvo.textContent = palavra.slice(0, c);
    let espera = apagando ? 45 : 90;
    if (!apagando && c === palavra.length) { apagando = true; espera = 1400; }
    else if (apagando && c === 0) { apagando = false; p = (p + 1) % palavras.length; espera = 400; }
    setTimeout(ciclo, espera);
  }
  alvo.textContent = ""; ciclo();
})();

/* ---------- 7. ROLAGEM: progresso, menu ativo e menu transparente ---------- */
const secoes = $$("[data-secao]");
const links = $$("#menu a");
let atual = 0, ticking = false;
function aoRolar() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#progresso").style.setProperty("--p", max > 0 ? scrollY / max : 0);
  let novo = 0;
  secoes.forEach((s, i) => { if (s.getBoundingClientRect().top <= innerHeight * 0.4) novo = i; });
  // chegou ao fim da página? marca a última seção
  if (max > 0 && scrollY >= max - 4) novo = secoes.length - 1;
  if (novo !== atual || !links.some((l) => l.classList.contains("ativo"))) {
    atual = novo;
    links.forEach((l, i) => {
      l.classList.toggle("ativo", i === atual);
      if (i === atual) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
    });
    const menu = $("#menu");
    menu.scrollTo({ left: links[atual].offsetLeft - menu.clientWidth / 2, behavior: "auto" });
  }
  // menu transparente sobre as seções escuras (hero e rodapé); claro sobre as outras
  const sobreEscuro = $$(".escuro").some((e) => { const r = e.getBoundingClientRect(); return r.top <= 50 && r.bottom >= 50; });
  $(".topo").classList.toggle("claro", !sobreEscuro);
  ticking = false;
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(aoRolar); } }, { passive: true });
addEventListener("resize", aoRolar);
aoRolar();

/* ---------- 8. CARTÕES 3D QUE VIRAM ---------- */
$$(".flip").forEach((card) => {
  const virar = () => {
    const virado = card.classList.toggle("virado");
    card.setAttribute("aria-pressed", virado);
  };
  card.addEventListener("click", virar);
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); virar(); }
  });
});

/* ---------- 9. LABORATÓRIO AO VIVO: um mini-Python ----------
   O navegador não roda Python, então o site TRADUZ o básico do Python para JavaScript
   (traduzirPython) e executa o resultado dentro de um iframe isolado.
   Depois mostra a saída (print) e a "memória" (as variáveis guardadas). */

// Mostra um valor do jeito do Python (True, None, texto entre aspas dentro de listas...).
// Esta função também é copiada para dentro do iframe.
function fmtPy(v, dentro) {
  if (v === true) return "True";
  if (v === false) return "False";
  if (v === null || v === undefined) return "None";
  if (typeof v === "string") return dentro ? "'" + v + "'" : v;
  if (Array.isArray(v)) return "[" + v.map((x) => fmtPy(x, true)).join(", ") + "]";
  return String(v);
}

// Traduz Python básico para JavaScript. Devolve o código JS e os nomes das variáveis criadas.
function traduzirPython(codigo) {
  const nomes = [], blocos = [], js = [];
  const guardar = (n) => { if (!blocos.some((b) => b.tipo === "def") && !nomes.includes(n)) nomes.push(n); };
  // troca palavras do Python por JavaScript (só fora de textos)
  const expr = (t) => t
    .replace(/\bTrue\b/g, "true").replace(/\bFalse\b/g, "false").replace(/\bNone\b/g, "null")
    .replace(/\band\b/g, "&&").replace(/\bor\b/g, "||").replace(/\bnot\b/g, "!")
    .replace(/([\w.]+)\s*\/\/\s*([\w.]+)/g, "Math.floor($1 / $2)");
  // separa os textos entre aspas do resto da linha; f"..." vira template string; # começa um comentário
  function converter(linha) {
    const re = /(f?)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g;
    let saida = "", fim = 0, m;
    const codigoPuro = (t) => { const i = t.indexOf("#"); return i < 0 ? [expr(t), false] : [expr(t.slice(0, i)), true]; };
    while ((m = re.exec(linha))) {
      const [parte, cortou] = codigoPuro(linha.slice(fim, m.index));
      saida += parte;
      if (cortou) return saida;
      if (m[1]) saida += "`" + m[2].slice(1, -1).replace(/`/g, "\\`").replace(/\{([^{}]+)\}/g, (_, e) => "${fmtPy(" + expr(e) + ")}") + "`";
      else saida += m[2];
      fim = re.lastIndex;
    }
    return saida + codigoPuro(linha.slice(fim))[0];
  }
  codigo.replace(/\t/g, "    ").split("\n").forEach((bruta) => {
    const t = converter(bruta).trim();
    if (!t) return; // linha vazia ou só comentário
    const nivel = bruta.match(/^ */)[0].length;
    while (blocos.length && nivel <= blocos[blocos.length - 1].nivel) { blocos.pop(); js.push("  ".repeat(blocos.length) + "}"); }
    const recuo = "  ".repeat(blocos.length);
    let m;
    if ((m = t.match(/^(if|elif|while)\s+(.*):$/))) {
      js.push(recuo + (m[1] === "elif" ? "else if" : m[1]) + " (" + m[2] + ") {"); blocos.push({ nivel, tipo: m[1] });
    } else if (/^else\s*:$/.test(t)) {
      js.push(recuo + "else {"); blocos.push({ nivel, tipo: "else" });
    } else if ((m = t.match(/^for\s+(\w+)\s+in\s+range\((.*)\)\s*:$/))) {
      const a = m[2].split(",").map((x) => x.trim());
      const [ini, fimR, passo] = a.length === 1 ? ["0", a[0], "1"] : [a[0], a[1], a[2] || "1"];
      guardar(m[1]);
      // contador escondido: no Python a variável do for guarda o último valor (2 em range(3)), como aqui
      js.push(recuo + `for (var __c_${m[1]} = ${ini}; __c_${m[1]} < ${fimR}; __c_${m[1]} += ${passo}) {`);
      js.push(recuo + `  var ${m[1]} = __c_${m[1]};`); blocos.push({ nivel, tipo: "for" });
    } else if ((m = t.match(/^for\s+(\w+)\s+in\s+(.*):$/))) {
      guardar(m[1]);
      js.push(recuo + `for (var ${m[1]} of ${m[2]}) {`); blocos.push({ nivel, tipo: "for" });
    } else if ((m = t.match(/^def\s+(\w+)\((.*)\)\s*:$/))) {
      js.push(recuo + `function ${m[1]}(${m[2]}) {`); blocos.push({ nivel, tipo: "def" });
    } else if ((m = t.match(/^([A-Za-z_]\w*)\s*(\+=|-=|\*=|\/=|=)(?!=)\s*(.+)$/))) {
      // variável: "=" cria (var) e as demais contas só atualizam
      if (m[2] === "=") guardar(m[1]);
      js.push(recuo + (m[2] === "=" ? "var " : "") + `${m[1]} ${m[2]} ${m[3]};`);
    } else if (/^(pass)$/.test(t)) js.push(recuo + ";");
    else js.push(recuo + t + ";");
  });
  while (blocos.length) { blocos.pop(); js.push("  ".repeat(blocos.length) + "}"); }
  return { js: js.join("\n"), nomes };
}

// monta a página que roda dentro do iframe isolado (sandbox): sem acesso ao resto do site
function paginaPython(codigo) {
  const { js, nomes } = traduzirPython(codigo);
  let programa = "try {\n" + js + "\n} catch (e) { __erro(e); }\n__mem([" + nomes.map((n) => `["${n}", function () { return ${n}; }]`).join(",") + "]);";
  try { new Function(js); } // só confere a sintaxe (não executa)
  catch (e) { programa = '__erroTxt("Erro de sintaxe: confira parênteses, aspas e os dois pontos (:).");'; }
  const prelude = `
var __o = document.getElementById("o");
function print() { var p = []; for (var i = 0; i < arguments.length; i++) p.push(fmtPy(arguments[i])); __o.textContent += p.join(" ") + "\\n"; }
function type(v) { return "<class '" + (v === null ? "NoneType" : typeof v === "boolean" ? "bool" : typeof v === "string" ? "str" : Array.isArray(v) ? "list" : Number.isInteger(v) ? "int" : "float") + "'>"; }
function len(v) { return v.length; }
function str(v) { return fmtPy(v); }
function int(v) { return Math.trunc(Number(v)); }
function float(v) { return Number(v); }
function input() { throw new Error("input() ainda não funciona no laboratório"); }
function __erroTxt(t) { var s = document.createElement("span"); s.className = "e"; s.textContent = t; __o.appendChild(s); }
function __erro(e) { var m = String(e.message).match(/(\\w+) is not defined/); __erroTxt(m ? "NameError: o nome '" + m[1] + "' não foi definido" : "Erro: " + e.message); }
function __cel(tag, txt) { var e = document.createElement(tag); e.textContent = txt; return e; }
function __mem(lista) {
  var m = document.getElementById("m"), tb = document.createElement("table"), n = 0;
  var cab = document.createElement("tr"); ["nome", "valor", "tipo"].forEach(function (x) { cab.appendChild(__cel("th", x)); }); tb.appendChild(cab);
  lista.forEach(function (it) {
    var v; try { v = it[1](); } catch (e) { return; }
    if (v === undefined) return;
    var tr = document.createElement("tr"); n++;
    tr.appendChild(__cel("td", it[0])); tr.appendChild(__cel("td", fmtPy(v, true))); tr.appendChild(__cel("td", type(v).slice(8, -2)));
    tb.appendChild(tr);
  });
  m.appendChild(n ? tb : __cel("p", "(nenhuma variável guardada ainda)"));
}`;
  const estilo = "body{margin:0;padding:14px;font-family:ui-monospace,Consolas,monospace;font-size:14px;background:#120820;color:#efe9ff}" +
    ".t{font:700 12px system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#d8a8ff;margin:0 0 6px}" +
    "pre{margin:0 0 16px;min-height:60px;white-space:pre-wrap;background:#1d0f33;border-radius:10px;padding:10px}" +
    "table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:6px 10px;border-bottom:1px solid #3a2358}th{color:#d8a8ff;font-weight:700}td:nth-child(2){color:#fde68a}" +
    ".e{color:#ffb4cf}p{margin:0}";
  return "<!doctype html><meta charset='utf-8'><style>" + estilo + "</style>" +
    "<p class='t'>Saída (print)</p><pre id='o'></pre><p class='t'>Memória: variáveis guardadas</p><div id='m'></div>" +
    "<script>" + fmtPy.toString() + prelude + "\n" + programa.replace(/<\//g, "<\\/") + "<\/script>";
}

const EXEMPLOS = {
  variavel: '# Guardando valores em variáveis\nnome = "Ana"\nidade = 15\n\n# Mostrando o que foi guardado\nprint("Olá,", nome)\nprint(nome, "tem", idade, "anos")\n\n# Mudando o valor guardado\nidade = idade + 1\nprint(f"{nome} vai fazer {idade} anos")',
  tipos: 'idade = 15        # int: número inteiro\naltura = 1.62     # float: número com vírgula\nnome = "Ana"      # str: texto\nestuda = True     # bool: verdadeiro ou falso\n\nprint(type(idade))\nprint(type(altura))\nprint(type(nome))\nprint(type(estuda))',
  condicional: 'nota = 7\n\nif nota >= 8:\n    print("Excelente!")\nelif nota >= 6:\n    print("Aprovado!")\nelse:\n    print("Vamos para a recuperação")',
  repeticao: 'total = 0\n\nfor i in range(1, 6):\n    total = total + i\n    print("Somando", i, "=>", total)\n\nprint("Total final:", total)',
};
const labPy = $("#lab-py"), labIframe = $("#lab-iframe");
let exemploAtual = "variavel", tLab;
function executarLab() { labIframe.srcdoc = paginaPython(labPy.value); }
function carregarExemplo(nome) { exemploAtual = nome; labPy.value = EXEMPLOS[nome]; executarLab(); }
labPy.addEventListener("input", () => { clearTimeout(tLab); tLab = setTimeout(executarLab, 350); }); // roda 0,35s depois de digitar
$$("[data-exemplo]").forEach((b) => b.addEventListener("click", () => carregarExemplo(b.dataset.exemplo)));
$("#lab-restaurar").addEventListener("click", () => carregarExemplo(exemploAtual));
$("#lab-executar").addEventListener("click", executarLab);
carregarExemplo("variavel");

/* ---------- 10. QUIZ ---------- */
const PERGUNTAS = [
  // todas as respostas aparecem nas seções antes do Quiz (curso, linguagens, laboratório e plataforma)
  { p: "Quantas matérias o curso tem no 1º ano?", o: ["2", "6", "20"], c: 1, d: "São 6 matérias no 1º ano: estão na pasta em \"O que o curso oferece\"." },
  { p: "Onde estudamos Pensamento Computacional e Mentorias TEC?", o: ["Na Biblioteca Virtual da Seduc", "Em uma rede social", "Em um jogo de celular"], c: 0, d: "É a Biblioteca Virtual da Seduc-PI: bibliotecavirtual.seduc.pi.gov.br." },
  { p: "Em Python, qual comando mostra algo na tela?", o: ["mostrar", "tela", "print"], c: 2, d: "O print() mostra o resultado na tela." },
  { p: "Em nome = \"Ana\", o que é a palavra nome?", o: ["Uma variável, que guarda um valor", "Um computador", "Uma tabela"], c: 0, d: "Variável é uma caixinha com nome que guarda um valor." },
  { p: "Qual é o tipo do número inteiro 15 em Python?", o: ["str", "int", "bool"], c: 1, d: "int é número inteiro, float é decimal, str é texto e bool é verdadeiro ou falso." },
  { p: "Qual palavra o Python usa para o programa tomar uma decisão?", o: ["if", "print", "SELECT"], c: 0, d: "As condicionais usam if, elif e else." },
  { p: "Para repetir um pedaço do código várias vezes, usamos:", o: ["input", "else", "for"], c: 2, d: "A repetição é feita com for ou while." },
  { p: "No banco de dados, qual comando cria uma tabela?", o: ["CREATE TABLE", "NOVA PASTA", "PRINT TABLE"], c: 0, d: "CREATE TABLE cria a tabela onde os dados ficam organizados." },
  { p: "Qual comando SQL mostra os dados guardados na tabela?", o: ["DATE", "SELECT", "INT"], c: 1, d: "O SELECT busca e mostra as informações." },
  { p: "Nos métodos ágeis, como se chama a reunião rápida de todo dia?", o: ["Prova mensal", "Recreio", "Daily Scrum"], c: 2, d: "A Daily Scrum é a reunião diária para a equipe se alinhar." },
];
const caixaQuiz = $("#quiz-caixa");
const NQ = PERGUNTAS.length;
let feitas = new Set(), pontos = 0, perguntaAtual = null;

// tela de espera: pede para girar a roleta
function esperandoGiro(msg) {
  perguntaAtual = null;
  caixaQuiz.innerHTML = `<div class="quiz-espera"><span class="emoji" aria-hidden="true">🎡</span><p>${esc(msg)}</p></div>`;
}
// mostra a pergunta sorteada (n = 0 a 9)
function mostrarPergunta(n) {
  perguntaAtual = n;
  const q = PERGUNTAS[n];
  caixaQuiz.innerHTML = `
    <div class="quiz-topo"><span>Pergunta ${n + 1}</span><span>Respondidas: ${feitas.size}/${NQ} · Pontos: ${pontos}</span></div>
    <div class="quiz-barra" aria-hidden="true"><div style="width:${(feitas.size / NQ) * 100}%"></div></div>
    <h3>${esc(q.p)}</h3>
    <div class="opcoes">${q.o.map((t, i) => `<button class="opcao" data-i="${i}">${esc(t)}</button>`).join("")}</div>
    <p class="feedback" role="status"></p>
    <button class="btn" id="quiz-prox" hidden></button>`;
  $$(".opcao", caixaQuiz).forEach((b) => b.addEventListener("click", () => responder(+b.dataset.i)));
}
function responder(i) {
  const q = PERGUNTAS[perguntaAtual], ok = i === q.c;
  const botoes = $$(".opcao", caixaQuiz);
  botoes.forEach((b) => (b.disabled = true));
  botoes[i].classList.add(ok ? "certa" : "errada");
  botoes[q.c].classList.add("certa");
  if (ok) pontos++;
  feitas.add(perguntaAtual); marcarFeitas();
  const fb = $(".feedback", caixaQuiz);
  fb.className = "feedback " + (ok ? "ok" : "erro");
  fb.textContent = (ok ? "✅ Isso aí! " : "❌ Quase! ") + q.d;
  const prox = $("#quiz-prox");
  prox.hidden = false;
  const fim = feitas.size === NQ;
  prox.textContent = fim ? "Ver resultado" : "🎡 Girar de novo";
  prox.addEventListener("click", () => { if (fim) fimQuiz(); else { esperandoGiro("Gire a roleta de novo ou toque em um número."); $("#roleta-girar").focus(); } });
  prox.focus();
}
function fimQuiz() {
  const msg = pontos === NQ ? "Você prestou muita atenção! Nota máxima! 🏆" : pontos >= 6 ? "Muito bem! Você acompanhou a apresentação. 💪" : "Sem problema: no curso você aprende tudo isso. 🌱";
  caixaQuiz.innerHTML = `<div class="quiz-fim"><div class="nota">${pontos}/${NQ}</div><h3>${msg}</h3><button class="btn" id="quiz-again">↺ Jogar de novo</button></div>`;
  $("#quiz-again").addEventListener("click", () => { feitas.clear(); pontos = 0; marcarFeitas(); esperandoGiro("Gire a roleta ou toque em um número."); });
}
// a roleta sorteou a pergunta n
function sortear(n) {
  if (!feitas.has(n)) mostrarPergunta(n); // pergunta respondida (certa ou errada) não volta
}

/* ---------- 10b. ROLETA FÍSICA ----------
   O giro tem velocidade (graus por segundo) que vai diminuindo com o atrito até parar.
   Dá para arrastar e soltar (a velocidade do arrasto vira a força do giro). */
const ROLETA_G = $("#roleta-g"), ROLETA_PONTEIRO = $(".roleta-ponteiro"), ROLETA_NUMS = $("#roleta-nums");
(function desenharRoleta() {
  const F = 360 / NQ, R = 100, pt = (r, ang) => [(r * Math.sin((ang * Math.PI) / 180)).toFixed(2), (-r * Math.cos((ang * Math.PI) / 180)).toFixed(2)];
  let html = "";
  for (let k = 0; k < NQ; k++) {
    const c = k * F, [x0, y0] = pt(R, c - F / 2), [x1, y1] = pt(R, c + F / 2), [tx, ty] = pt(74, c);
    html += `<path class="fatia f${k % 5}" data-k="${k}" d="M0 0 L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z"/>`;
    html += `<text class="roleta-n" x="${tx}" y="${ty}" transform="rotate(${c} ${tx} ${ty})">${k + 1}</text>`;
    const [px, py] = pt(R - 3, c + F / 2); html += `<circle class="roleta-pino" cx="${px}" cy="${py}" r="2.6"/>`;
  }
  html += '<circle class="roleta-miolo" r="16"/>';
  ROLETA_G.innerHTML = html;
  ROLETA_NUMS.innerHTML = Array.from({ length: NQ }, (_, k) => `<button type="button" data-k="${k}" aria-label="Pergunta ${k + 1}">${k + 1}</button>`).join("");
})();
// pinta de cinza e bloqueia as perguntas já respondidas
function marcarFeitas() {
  $$(".fatia", ROLETA_G).forEach((p) => p.classList.toggle("feita", feitas.has(+p.dataset.k)));
  $$("button", ROLETA_NUMS).forEach((b) => { b.disabled = feitas.has(+b.dataset.k); b.classList.toggle("feita", b.disabled); });
  $("#roleta-girar").disabled = feitas.size === NQ; // acabaram as perguntas
}
(function roleta() {
  const svg = $("#roleta"), F = 360 / NQ;
  let rot = 0, vel = 0, raf = 0, ult = 0, arrastando = false, amostras = [], ultimaFatia = 0;
  const fatiaDe = (r) => Math.round((((-r % 360) + 360) % 360) / F) % NQ;
  const fatia = () => fatiaDe(rot); // qual fatia está sob o ponteiro
  const acabou = () => feitas.size === NQ;
  // se o alvo cair numa pergunta já respondida, avança no sentido do giro até a próxima livre
  const livre = (alvo, sentido) => {
    for (let i = 0; i < NQ; i++) { const a = alvo + sentido * i * F; if (!feitas.has(fatiaDe(a))) return a; }
    return alvo;
  };
  const pintar = () => {
    ROLETA_G.setAttribute("transform", `rotate(${rot})`);
    const f = fatia();
    if (f !== ultimaFatia) { ultimaFatia = f; ROLETA_PONTEIRO.classList.remove("bate"); void ROLETA_PONTEIRO.offsetWidth; ROLETA_PONTEIRO.classList.add("bate"); } // o ponteiro "bate" no pino
  };
  const parar = () => { cancelAnimationFrame(raf); raf = 0; };
  // desliza até o centro da fatia mais próxima (ou de uma fatia escolhida) e avisa o quiz
  function assentar(alvo, ms) {
    parar();
    const de = rot, tempo = ms || 300, t0 = performance.now();
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / tempo), e = 1 - Math.pow(1 - p, 3);
      rot = de + (alvo - de) * e; pintar();
      if (p < 1) raf = requestAnimationFrame(passo);
      else { raf = 0; sortear(fatia()); }
    };
    raf = requestAnimationFrame(passo);
  }
  const centro = () => Math.round(rot / F) * F;
  function girarComForca(v) {
    parar(); vel = v; ult = performance.now();
    esperandoGiro("Girando…"); // esconde a pergunta anterior enquanto a roleta gira
    const passo = (t) => {
      const dt = Math.min(0.05, (t - ult) / 1000); ult = t;
      rot += vel * dt; vel *= Math.exp(-1.1 * dt); pintar(); // o atrito reduz a velocidade aos poucos
      if (Math.abs(vel) < 14) {
        const alvo = livre(centro(), Math.sign(vel) || 1);
        assentar(alvo, 350 + Math.abs(alvo - rot) * 5); return;
      }
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
  }
  $("#roleta-girar").addEventListener("click", () => {
    if (acabou()) return;
    if (reduzir) { rot = livre(-Math.floor(Math.random() * NQ) * F, 1); pintar(); sortear(fatia()); return; }
    girarComForca(750 + Math.random() * 600);
  });
  // escolher pelo número: a roleta gira até aquela fatia
  ROLETA_NUMS.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const k = +b.dataset.k;
    const base = -k * F, voltas = Math.round((rot - base) / 360);
    const alvo = base + (reduzir ? voltas : voltas - 1) * 360; // uma volta extra para dar o efeito
    if (reduzir) { rot = alvo; pintar(); sortear(k); } else assentar(alvo, 1100);
  });
  // arrastar com o mouse ou o dedo
  const ang = (e) => { const r = svg.getBoundingClientRect(); return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI; };
  let angAnt = 0;
  svg.addEventListener("pointerdown", (e) => { if (acabou()) return; parar(); arrastando = true; angAnt = ang(e); amostras = [[performance.now(), rot]]; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener("pointermove", (e) => {
    if (!arrastando) return;
    let d = ang(e) - angAnt; if (d > 180) d -= 360; if (d < -180) d += 360;
    angAnt = ang(e); rot += d; pintar();
    amostras.push([performance.now(), rot]); if (amostras.length > 8) amostras.shift();
  });
  const soltar = () => {
    if (!arrastando) return; arrastando = false;
    const agora = performance.now(), rec = amostras.filter((a) => agora - a[0] < 120);
    let v = 0;
    if (rec.length > 1) { const p = rec[0], u = rec[rec.length - 1]; v = ((u[1] - p[1]) / Math.max(1, u[0] - p[0])) * 1000; }
    v = Math.max(-1800, Math.min(1800, v));
    if (Math.abs(v) > 120) girarComForca(v); else assentar(livre(centro(), 1), 400);
  };
  svg.addEventListener("pointerup", soltar); svg.addEventListener("pointercancel", soltar);
})();
esperandoGiro("Gire a roleta ou toque em um número.");

/* ---------- MATÉRIAS: clicar em um card abre a janela com ele inteiro ---------- */
(function materias() {
  const dlg = $("#materia-dialog");
  $$(".carta").forEach((carta) => carta.addEventListener("click", () => {
    $("#md-emoji").textContent = $(".carta-emoji", carta).textContent;
    $("#md-titulo").textContent = $(".carta-titulo", carta).textContent;
    $("#md-desc").textContent = $(".carta-desc", carta).textContent;
    $("#md-plat").hidden = carta.dataset.plat !== "1";
    dlg.showModal();
  }));
  $("#md-fechar").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // clicar fora também fecha
})();

/* ---------- 11. COMO FOI FEITO: do zero ao programa Python ----------
   Passo 1: criar a pasta no Windows. Passos 2 a 6: o VS Code (arquivo .py, variáveis, print, if e for, tudo junto).
   O resultado do terminal é calculado de verdade pelo mesmo tradutor Python do Laboratório. */
const PY_VARS = `# programa.py
# variável = caixinha com nome que guarda um valor
nome = "Ana"       # texto (str)
idade = 15         # número inteiro (int)
nota = 7.5         # número com vírgula (float)
aprovada = True    # verdadeiro ou falso (bool)`;
const PY_PRINT = PY_VARS + `

# print() mostra o valor na tela
print("Aluna:", nome)
print("Idade:", idade)
print("Nota:", nota)`;
const PY_COND = PY_PRINT + `

# condicional: o programa decide o que fazer
if nota >= 6:
    print("Situação: aprovada")
else:
    print("Situação: recuperação")

# repetição: faz a mesma coisa várias vezes
for i in range(1, 4):
    print("Tarefa", i, "concluída")`;
const PY_FINAL = `# programa.py: meu primeiro programa
nome = "Ana"
idade = 15
nota = 7.5

print(f"{nome} tem {idade} anos")

if nota >= 6:
    print("Situação: aprovada")
else:
    print("Situação: recuperação")

total = 0
for i in range(1, 4):
    total = total + i
    print("Tarefa", i, "concluída")

print("Total de tarefas:", total)`;

// roda o código Python (nosso, escrito acima) com o tradutor do Laboratório e devolve o que apareceria no terminal
function rodarPy(py) {
  try {
    let saida = "";
    const print = (...x) => { saida += x.map((v) => fmtPy(v)).join(" ") + "\n"; };
    new Function("print", "fmtPy", traduzirPython(py).js)(print, fmtPy);
    return saida.trimEnd();
  } catch (e) { return "Erro: " + e.message; }
}

const ARV_PASTA = [["meu-projeto", 0]];
const ARV_ARQ = [["meu-projeto", 0], ["programa.py", 1]];
const aba = (codigo, destacar) => [{ nome: "programa.py", lang: "py", codigo, destacar }];
const rodar = (codigo) => [{ cmd: "python programa.py", saida: rodarPy(codigo) }];

const PASSOS = [
  { titulo: "Criar a pasta do projeto", windows: true,
    texto: "Todo projeto começa em uma pasta. No Windows: botão direito num espaço vazio → Novo → Pasta, e dar um nome (sem acentos nem espaços, como meu-projeto). É nela que vamos guardar tudo.",
    analogia: "🗂️ É como separar uma gaveta só para o seu projeto: tudo fica no mesmo lugar." },
  { titulo: "Abrir no VS Code e criar o arquivo",
    texto: "Abrimos a pasta no VS Code (Arquivo → Abrir Pasta) e criamos um arquivo novo. A extensão diz a linguagem: programa.py é Python (o que vemos no curso) e programa.js seria JavaScript. Escolhemos .py.",
    analogia: "📓 O arquivo é o caderno onde o programa será escrito, e a extensão .py é a capa que diz em que língua ele está.",
    arvore: ARV_ARQ, abas: aba("# programa.py\n# Escreva o seu programa aqui\n"), digitar: true, terminal: [] },
  { titulo: "Criar as variáveis",
    texto: "Variável é uma caixinha com nome que guarda um valor: nome = \"Ana\". Cada valor tem um tipo: texto (str), inteiro (int), decimal (float) ou verdadeiro/falso (bool). Rode o arquivo e você verá que nada aparece: variáveis só guardam.",
    analogia: "📦 Caixa com etiqueta: o nome diz o que tem dentro e o conteúdo pode mudar quando precisar.",
    arvore: ARV_ARQ, abas: aba(PY_VARS), digitar: true, terminal: [{ saida: "(nada aparece ainda: as variáveis só guardam os valores)" }] },
  { titulo: "Mostrar na tela com print",
    texto: "O print() mostra o valor da variável na tela. Agora sim: salvamos (Ctrl+S) e rodamos no terminal com python programa.py. O resultado aparece embaixo.",
    analogia: "🗣️ O print() é o programa falando: ele lê a caixinha e conta o que tem dentro.",
    arvore: ARV_ARQ, abas: aba(PY_PRINT, [/^print|# print/]), digitar: true, terminal: rodar(PY_PRINT) },
  { titulo: "Condicionais e repetições",
    texto: "O if/else faz o programa decidir: se a nota é 6 ou mais, aprovada; senão, recuperação. O for repete um bloco: aqui, 3 vezes. A recuada (4 espaços) mostra o que pertence a cada bloco.",
    analogia: "🚦 O if é um semáforo que escolhe o caminho; o for é a esteira que repete a mesma tarefa várias vezes.",
    arvore: ARV_ARQ, abas: aba(PY_COND, [/condicional|repetição|^if|^else|^for|^    /]), digitar: true, terminal: rodar(PY_COND) },
  { titulo: "Tudo junto funcionando",
    texto: "Juntamos variáveis, print, if e for em um programa só. O total é somado dentro da repetição e o terminal mostra o resultado completo. Mude a nota para 4, salve e rode de novo: a situação muda sozinha!",
    analogia: "🧩 Cada peça sozinha faz pouco; juntas formam um programa que decide, repete e responde.",
    arvore: ARV_ARQ, abas: aba(PY_FINAL, [/total|f"/]), digitar: false, terminal: rodar(PY_FINAL) },
];

(function vscPassoAPasso() {
  const arvore = $("#vsc-arvore"), abasEl = $("#vsc-abas"), editor = $("#vsc-editor"), term = $("#vsc-terminal");
  const ICONES = { py: "🐍", js: "⚙️" };
  let ficha = 0, passoAtual = 0, abaAtiva = null, abasAtuais = [], tocando = false;

  // cada linha vira um <span class="ln">; linhas "destacar" ganham fundo amarelo (o que mudou)
  function codigoHtml(texto, lang, destacar) {
    return texto.split("\n").map((l) => `<span class="ln${destacar && destacar.some((re) => re.test(l)) ? " nova" : ""}">${realcar(l, lang) || " "}</span>`).join("");
  }
  function desenharArvore(lista, anterior) {
    arvore.innerHTML = "";
    lista.forEach(([nome, nivel]) => {
      const li = document.createElement("li");
      const ehPasta = !nome.includes(".");
      li.className = "arq-item" + (anterior && !anterior.some((x) => x[0] === nome) ? " novo" : "");
      li.style.setProperty("--n", nivel);
      li.textContent = (ehPasta ? "📁 " : (ICONES[nome.split(".").pop()] || "📄") + " ") + nome;
      arvore.append(li);
    });
  }
  function desenharAbas() {
    abasEl.innerHTML = "";
    abasAtuais.forEach((a) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "aba ativo"; b.textContent = a.nome;
      abasEl.append(b);
    });
  }
  async function digitarArquivo(a, minha) {
    const passo = reduzir ? a.codigo.length : 3;
    for (let i = 0; i <= a.codigo.length; i += passo) {
      if (minha !== ficha) return false;
      editor.innerHTML = codigoHtml(a.codigo.slice(0, i), a.lang);
      editor.scrollTop = editor.scrollHeight;
      if (i < a.codigo.length) await esperar(20);
    }
    editor.innerHTML = codigoHtml(a.codigo, a.lang, a.destacar);
    editor.scrollTop = 0;
    return true;
  }
  async function terminalizar(itens, minha, instantaneo) {
    term.innerHTML = "";
    for (const it of itens) {
      const linha = document.createElement("div"); term.append(linha);
      if (it.cmd) {
        linha.innerHTML = '<span class="t-cmd">$ </span>'; const txt = document.createElement("span"); linha.append(txt);
        for (const letra of it.cmd) { txt.textContent += letra; if (!instantaneo && !reduzir) await esperar(40); if (minha !== ficha) return false; }
        if (!instantaneo && !reduzir) await esperar(350);
        if (it.saida) { const s = document.createElement("div"); s.className = "t-ok"; s.textContent = it.saida; term.append(s); }
      } else linha.textContent = it.saida;
      if (minha !== ficha) return false;
    }
    const fim = document.createElement("div"); fim.innerHTML = '<span class="t-cmd">$ </span><span class="t-cursor"></span>'; term.append(fim);
    return true;
  }
  // passo 1: a pasta sendo criada no Windows (botão direito → Novo → Pasta → nome)
  async function animarWindows(minha, instantaneo) {
    const lista = $("#win-lista"), menu = $("#win-menu"), sub = $("#win-sub"), leg = $("#win-legenda"), novo = $("#win-novo"), pasta = $("#win-pasta");
    const final = () => { menu.hidden = true; sub.hidden = true; lista.innerHTML = '<li class="win-pasta">📁 meu-projeto</li>'; leg.textContent = "Pronto! A pasta meu-projeto foi criada."; };
    lista.innerHTML = ""; menu.hidden = true; sub.hidden = true; novo.classList.remove("sel"); pasta.classList.remove("sel");
    if (instantaneo || reduzir) { final(); return true; }
    const pausa = async (ms) => { await esperar(ms); return minha === ficha; };
    leg.textContent = "1. Clique com o botão direito em um espaço vazio";
    if (!(await pausa(1400))) return false; menu.hidden = false;
    if (!(await pausa(1000))) return false; leg.textContent = "2. Escolha Novo → Pasta"; novo.classList.add("sel"); sub.hidden = false;
    if (!(await pausa(1200))) return false; pasta.classList.add("sel");
    if (!(await pausa(900))) return false;
    menu.hidden = true;
    const li = document.createElement("li"); li.className = "win-pasta editando"; lista.append(li);
    leg.textContent = "3. Digite o nome e tecle Enter";
    for (const letra of "meu-projeto") { li.textContent = (li.textContent || "📁 ") + letra; if (!(await pausa(130))) return false; }
    if (!(await pausa(700))) return false;
    final(); return true;
  }
  // mostra um passo. instantaneo = sem animação de digitação
  async function irParaPasso(i, instantaneo) {
    const minha = ++ficha, p = PASSOS[i], ant = i > 1 ? PASSOS[i - 1].arvore : ARV_PASTA;
    passoAtual = i;
    $$("#vsc-passos button").forEach((b) => { if (+b.dataset.passo === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    $("#vsc-num").textContent = `Passo ${i + 1} de ${PASSOS.length}`;
    $("#vsc-titulo").textContent = p.titulo; $("#vsc-texto").textContent = p.texto; $("#vsc-analogia").textContent = p.analogia;
    $("#vsc-win").hidden = !p.windows; $("#vsc-janela").hidden = !!p.windows;
    if (p.windows) return animarWindows(minha, instantaneo);
    desenharArvore(p.arvore, ant);
    abasAtuais = p.abas; desenharAbas();
    $$(".arq-item", arvore).forEach((li) => li.classList.toggle("ativo", li.textContent.includes("programa.py")));
    term.innerHTML = "";
    if (instantaneo || !p.digitar) {
      editor.innerHTML = codigoHtml(p.abas[0].codigo, "py", p.abas[0].destacar);
    } else if (!(await digitarArquivo(p.abas[0], minha))) return false;
    return terminalizar(p.terminal, minha, instantaneo);
  }
  async function tocar() {
    const botao = $("#vsc-tocar");
    if (tocando) { tocando = false; botao.textContent = "▶ Tocar passo a passo"; irParaPasso(passoAtual, true); return; }
    tocando = true; botao.textContent = "⏸ Parar";
    for (let i = 0; i < PASSOS.length && tocando; i++) {
      const completo = await irParaPasso(i);
      if (!completo || !tocando) break;
      await esperar(reduzir ? 800 : 2500);
    }
    tocando = false; botao.textContent = "▶ Tocar passo a passo";
  }
  $$("#vsc-passos button").forEach((b) => b.addEventListener("click", () => { tocando = false; $("#vsc-tocar").textContent = "▶ Tocar passo a passo"; irParaPasso(+b.dataset.passo); }));
  $("#vsc-tocar").addEventListener("click", tocar);
  irParaPasso(0, true); // começa já mostrando o passo 1
})();

/* ---------- 11b. CICLO ÁGIL: acende passo a passo ---------- */
function rodarFluxo() {
  const f = $("#fluxo-agil");
  f.classList.remove("rodando"); void f.offsetWidth; // força o navegador a "reiniciar"
  f.classList.add("rodando");
}
$("#btn-fluxo").addEventListener("click", rodarFluxo);
new IntersectionObserver((es, ob) => es.forEach((e) => { if (e.isIntersecting) { rodarFluxo(); ob.disconnect(); } }), { threshold: 0.6 }).observe($("#fluxo-agil"));

/* ---------- 12. HERO: símbolos de programação no fundo ---------- */
(function simbolos() {
  const caixa = $("#simbolos");
  const lista = ["</>", "{ }", "( )", "[ ]", ";", "=>", "&&", "||", "//", "#", "01", "10", "<div>", "fn()", "if", "=", "!=", "++", "const", "$", "%", "*", "<>", "..", "0x", "return", "{ ; }", "</>"];
  const cores = ["#ffffff", "#d8a8ff", "#fbbf24", "#a5d8ff"];
  // posições "espalhadas" calculadas com números fixos (sempre iguais, sem sorteio)
  lista.forEach((txt, i) => {
    const sim = document.createElement("div");
    sim.className = "sim";
    const x = (i * 37 + 7) % 96, y = (i * 53 + 11) % 92;
    sim.style.cssText = `--x:${x}%;--y:${y}%;--p:${6 + (i % 5) * 5}`;
    const sp = document.createElement("span");
    sp.textContent = txt;
    sp.style.cssText = `--s:${1.1 + (i % 4) * 0.7}rem;--c:${cores[i % cores.length]};--o:${0.14 + (i % 3) * 0.07};--d:${9 + (i % 6) * 2}s;--dl:-${(i * 1.7).toFixed(1)}s`;
    sim.append(sp); caixa.append(sim);
  });
})();

/* ---------- 13. HERO: o mouse move o fundo e inclina as logos em 3D ---------- */
(function mouse3d() {
  const hero = $("#hero");
  if (reduzir || !matchMedia("(pointer: fine)").matches) return;
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;   // -0,5 a 0,5
    const ny = (e.clientY - r.top) / r.height - 0.5;
    hero.style.setProperty("--mx", (nx * -2).toFixed(2)); // parallax dos símbolos
    hero.style.setProperty("--my", (ny * -2).toFixed(2));
    $$(".logo-3d", hero).forEach((l) => {                 // inclinação das logos
      l.style.setProperty("--ry", (nx * 28).toFixed(1) + "deg");
      l.style.setProperty("--rx", (ny * -28).toFixed(1) + "deg");
    });
  });
  hero.addEventListener("pointerleave", () => {
    hero.style.setProperty("--mx", 0); hero.style.setProperty("--my", 0);
    $$(".logo-3d", hero).forEach((l) => { l.style.setProperty("--ry", "0deg"); l.style.setProperty("--rx", "0deg"); });
  });
})();

/* ---------- CARROSSEL DA ROSQUINHA: gira sozinho (mesmo com o mouse em cima) e dá para arrastar ----------
   O ângulo vai para a variável CSS --rot. Arrastar soma graus; ao soltar, o impulso diminui até voltar ao giro lento. */
(function carrossel() {
  const cena = $(".anel-cena"), anel = $(".anel");
  if (reduzir) return; // sem movimento: o CSS mostra uma grade comum
  const VEL = -6, GRAUS_POR_PX = 0.35; // giro lento (graus por segundo) e sensibilidade do arraste
  let ang = 0, impulso = 0, arrastando = false, xAnt = 0, tAnt = 0, visivel = true, t0 = performance.now();
  new IntersectionObserver((e) => { visivel = e[0].isIntersecting; }).observe(cena);
  function quadro(t) {
    const dt = Math.min((t - t0) / 1000, 0.05); t0 = t;
    if (visivel && !arrastando) { ang += (VEL + impulso) * dt; impulso *= Math.pow(0.05, dt); }
    anel.style.setProperty("--rot", ang.toFixed(2) + "deg");
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
  cena.addEventListener("pointerdown", (e) => {
    arrastando = true; xAnt = e.clientX; tAnt = e.timeStamp; impulso = 0;
    cena.classList.add("arrastando"); cena.setPointerCapture(e.pointerId);
  });
  cena.addEventListener("pointermove", (e) => {
    if (!arrastando) return;
    const dg = (e.clientX - xAnt) * GRAUS_POR_PX;
    ang += dg;
    const dt = (e.timeStamp - tAnt) / 1000;
    if (dt > 0) impulso = Math.max(-240, Math.min(240, dg / dt)); // velocidade do arraste, em graus por segundo
    xAnt = e.clientX; tAnt = e.timeStamp;
  });
  const soltar = () => { arrastando = false; cena.classList.remove("arrastando"); };
  cena.addEventListener("pointerup", soltar);
  cena.addEventListener("pointercancel", soltar);
  // teclado: setas giram um cartão
  cena.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); ang += 360 / 7; }
    if (e.key === "ArrowRight") { e.preventDefault(); ang -= 360 / 7; }
  });
})();

/* ---------- 14. GERADOR DE QR CODE (JavaScript puro, saída em SVG) ----------
   Modo byte (UTF-8), correção de erro M, versão escolhida pelo tamanho do texto.
   Passos: texto → bytes → códigos de correção (Reed-Solomon) → desenho dos módulos → máscara. */
function gerarQR(texto) {
  const ECC_BLOCO = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
  const N_BLOCOS = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];
  const bytes = [...new TextEncoder().encode(texto)];
  // quantos módulos de dados cabem em cada versão
  const brutos = (v) => {
    let r = (16 * v + 128) * v + 64;
    if (v >= 2) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36; }
    return r;
  };
  const capacidade = (v) => Math.floor(brutos(v) / 8) - ECC_BLOCO[v] * N_BLOCOS[v];
  let ver = 1;
  while (ver <= 40 && 4 + (ver < 10 ? 8 : 16) + bytes.length * 8 > capacidade(ver) * 8) ver++;
  if (ver > 40) return null; // texto grande demais

  // 1) bits de dados: modo byte + tamanho + bytes + terminador + enchimento
  const bits = [];
  const poe = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  poe(4, 4); poe(bytes.length, ver < 10 ? 8 : 16); bytes.forEach((b) => poe(b, 8));
  poe(0, Math.min(4, capacidade(ver) * 8 - bits.length));
  poe(0, (8 - bits.length % 8) % 8);
  const dados = [];
  for (let i = 0; i < bits.length; i += 8) dados.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let pad = 0xEC; dados.length < capacidade(ver); pad ^= 0xEC ^ 0x11) dados.push(pad);

  // 2) correção de erros Reed-Solomon (aritmética no campo GF(256))
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  const divisor = (d) => {
    const r = new Array(d).fill(0); r[d - 1] = 1; let raiz = 1;
    for (let i = 0; i < d; i++) { for (let j = 0; j < d; j++) { r[j] = mul(r[j], raiz); if (j + 1 < d) r[j] ^= r[j + 1]; } raiz = mul(raiz, 2); }
    return r;
  };
  const resto = (dat, div) => {
    const r = div.map(() => 0);
    dat.forEach((b) => { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); });
    return r;
  };
  const nb = N_BLOCOS[ver], eccLen = ECC_BLOCO[ver], total = Math.floor(brutos(ver) / 8);
  const curtos = nb - total % nb, lenCurto = Math.floor(total / nb), div = divisor(eccLen);
  const blocos = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const dat = dados.slice(k, k + lenCurto - eccLen + (i < curtos ? 0 : 1)); k += dat.length;
    const ecc = resto(dat, div);
    if (i < curtos) dat.push(0);
    blocos.push(dat.concat(ecc));
  }
  const final = [];
  for (let i = 0; i < blocos[0].length; i++) blocos.forEach((b, j) => { if (i !== lenCurto - eccLen || j >= curtos) final.push(b[i]); });

  // 3) matriz de módulos: padrões fixos (localizadores, alinhamento, tempo)
  const n = ver * 4 + 17;
  const mod = Array.from({ length: n }, () => new Array(n).fill(false));
  const fixo = Array.from({ length: n }, () => new Array(n).fill(false));
  const set = (x, y, v) => { mod[y][x] = v; fixo[y][x] = true; };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  [[3, 3], [n - 4, 3], [3, n - 4]].forEach(([x, y]) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy;
      if (xx >= 0 && xx < n && yy >= 0 && yy < n) set(xx, yy, d !== 2 && d !== 4);
    }
  });
  const pos = [];
  if (ver > 1) {
    const na = Math.floor(ver / 7) + 2, passo = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2;
    pos.push(6); for (let p = n - 7; pos.length < na; p -= passo) pos.splice(1, 0, p);
  }
  pos.forEach((x, i) => pos.forEach((y, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  const formato = (mask) => { // bits de formato (nível M = 0) protegidos por código BCH
    const d = (0 << 3) | mask; let r = d;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((d << 10) | r) ^ 0x5412, bit = (i) => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i));
    set(8, n - 8, true);
  };
  formato(0); // reserva a área; é redesenhada com a máscara escolhida
  if (ver >= 7) {
    let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
    const b = (ver << 12) | r;
    for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = Math.floor(i / 3), v = ((b >>> i) & 1) === 1; set(a, c, v); set(c, a, v); }
  }

  // 4) coloca os bits de dados em zigue-zague, de baixo para cima, em colunas duplas
  let k = 0;
  for (let dir = n - 1; dir >= 1; dir -= 2) {
    if (dir === 6) dir = 5;
    for (let v = 0; v < n; v++) for (let j = 0; j < 2; j++) {
      const x = dir - j, y = ((dir + 1) & 2) === 0 ? n - 1 - v : v;
      if (!fixo[y][x] && k < final.length * 8) { mod[y][x] = ((final[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; }
    }
  }

  // 5) escolhe a máscara com menor "penalidade" (evita padrões que confundem a câmera)
  const MASCARAS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
    (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  const penalidade = (m) => {
    let p = 0;
    const linhas = [...m.map((l) => l.map(Number).join("")), ...m[0].map((_, x) => m.map((l) => +l[x]).join(""))];
    linhas.forEach((l) => {
      (l.match(/0{5,}|1{5,}/g) || []).forEach((r) => { p += 3 + r.length - 5; });
      p += 40 * (l.match(/(?=(0000)?1011101(0000)?)/g) || []).length;
    });
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
    const escuros = m.flat().filter(Boolean).length;
    return p + Math.floor(Math.abs(escuros * 20 - n * n * 10) / (n * n)) * 10;
  };
  let melhor = null, melhorP = Infinity;
  for (let mk = 0; mk < 8; mk++) {
    const m = mod.map((l) => l.slice());
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fixo[y][x] && MASCARAS[mk](x, y)) m[y][x] = !m[y][x];
    const p = penalidade(m);
    if (p < melhorP) { melhorP = p; melhor = { m, mk }; }
  }
  formato(melhor.mk);
  // refaz só a área de formato na matriz escolhida
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (fixo[y][x] && (x < 9 && y < 9 || x < 9 && y >= n - 8 || x >= n - 8 && y < 9)) melhor.m[y][x] = mod[y][x];
  return { tamanho: n, versao: ver, modulos: melhor.m };
}

// transforma a matriz em SVG: quadrado escuro sobre fundo branco, com borda de silêncio de 4 módulos
function qrParaSVG(qr) {
  const borda = 4, t = qr.tamanho + borda * 2;
  let linhas = "";
  qr.modulos.forEach((linha, y) => {
    let d = "";
    linha.forEach((escuro, x) => { if (escuro) d += `M${x + borda} ${y + borda}h1v1h-1z`; });
    if (d) linhas += `<path class="qr-linha" style="--r:${y}" d="${d}" fill="#000"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges" aria-hidden="true"><rect width="${t}" height="${t}" fill="#fff"/>${linhas}</svg>`;
}

/* ---------- 15. SEÇÃO FEEDBACK: mostra o QR e o botão ---------- */
function montarFeedback(url) {
  const caixa = $("#qr-caixa"), botao = $("#qr-botao"), txt = $("#qr-url");
  caixa.classList.remove("visivel");
  if (!url || url === "COLE_AQUI_O_LINK_DO_GOOGLE_FORMS") { // link ainda não definido: não gera QR inválido
    caixa.innerHTML = '<p class="qr-aviso">Defina FORM_URL no script.js</p>';
    botao.hidden = true; txt.textContent = ""; return;
  }
  const qr = gerarQR(url);
  if (!qr) { caixa.innerHTML = '<p class="qr-aviso">Link grande demais para o QR.</p>'; return; }
  caixa.innerHTML = qrParaSVG(qr);
  botao.hidden = false; botao.href = url; txt.textContent = url;
  // o QR "desenha" quando o cartão aparece na tela
  if (reduzir) caixa.classList.add("visivel"); else obsQR.observe(caixa);
}
const obsQR = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("visivel"); obsQR.unobserve(e.target); }
}), { threshold: 0.4 });
montarFeedback(FORM_URL);
