let modo = null;
let pontos = 0;
let pares = [];
let mensagem = "";
let somAcerto, somErro;
let dificuldade = "facil";
let tempoRestante = 30;
let timerAtivo = false;
let ultimoTempo = 0;
let hoverIndex = -1;
let clickedIndex = -1;
let animTime = 0;
let acertos = 0;
let nivel = 1;
let paresClicados = [];
let mostrarTutorial = false;
let tutorialTempo = 0;
let vidas = 5;
let dicasUsadas = 0;
let mostrarDica = false;
let gameOver = false;

function preload() {
  somAcerto = loadSound("https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg", () => {}, () => console.warn('Erro ao carregar som de acerto'));
  somErro = loadSound("https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg", () => {}, () => console.warn('Erro ao carregar som de erro'));
}

function iniciarJogo(tipo) {
  modo = tipo;
  const diffSelect = document.getElementById("dificuldade");
  dificuldade = diffSelect ? diffSelect.value : "facil";
  pontos = 0;
  mensagem = "";
  pares = [];
  acertos = 0;
  nivel = 1;
  paresClicados = [];
  mostrarTutorial = true;
  tutorialTempo = millis();
  tempoRestante = dificuldade === "facil" ? 40 : dificuldade === "medio" ? 30 : 20;
  timerAtivo = false;
  ultimoTempo = millis();
  vidas = 5;
  dicasUsadas = 0;
  mostrarDica = false;
  gameOver = false;

  document.querySelector(".menu").style.display = "none";

  if (!document.querySelector("canvas")) {
    let canvas = createCanvas(900, 500);
    canvas.parent("jogo-container");
  }

  let botaoVoltar = document.createElement("button");
  botaoVoltar.textContent = "🔙 Voltar ao Menu";
  botaoVoltar.classList.add("voltar");
  botaoVoltar.onclick = voltarMenu;
  document.getElementById("jogo-container").appendChild(botaoVoltar);

  loop();
}

function voltarMenu() {
  modo = null;
  pares = [];
  pontos = 0;
  timerAtivo = false;
  document.querySelector(".menu").style.display = "block";
  document.getElementById("jogo-container").innerHTML = "";
  noLoop();
  clear();
}

function setup() {
  let canvas = createCanvas(900, 500);
  canvas.parent("jogo-container");
  noLoop();
  textAlign(CENTER, CENTER);
  textSize(18);
}

function draw() {
  // Gradiente de fundo
  for (let i = 0; i <= height; i++) {
    let inter = map(i, 0, height, 0, 1);
    let c = lerpColor(color(20, 30, 60), color(60, 20, 80), inter);
    stroke(c);
    line(0, i, width, i);
  }
  
  if (!modo) return;

  // UI com sombras
  drawShadowText(`💎 ${pontos} | Nível ${nivel}`, width - 120, 30, 18, color(255, 215, 0));
  let timerColor = tempoRestante <= 10 ? color(255, 100, 100) : color(100, 255, 150);
  drawShadowText(`⏱️ ${tempoRestante}s`, 100, 30, 22, timerColor);
  
  // Vidas
  let vidasText = "❤️".repeat(vidas) + "🖤".repeat(5 - vidas);
  drawShadowText(`${vidasText}`, width/2, 30, 18, color(255, 100, 100));
  
  // Botão de dica
  let dicaX = 50, dicaY = 70;
  let dicaHover = mouseX > dicaX - 30 && mouseX < dicaX + 30 && mouseY > dicaY - 15 && mouseY < dicaY + 15;
  fill(dicaHover ? color(255, 255, 100) : color(200, 200, 100));
  stroke(255);
  strokeWeight(2);
  rect(dicaX - 30, dicaY - 15, 60, 30, 5);
  fill(0);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(14);
  text("💡 Dica", dicaX, dicaY);

  if (timerAtivo && millis() - ultimoTempo >= 1000) {
    ultimoTempo = millis();
    tempoRestante--;
    if (tempoRestante <= 0) {
      timerAtivo = false;
      mensagem = "⏰ Tempo esgotado!";
      noLoop();
    }
  }

  if (modo === "reflexiva") jogoReflexiva();
  if (modo === "simetrica") jogoSimetrica();
  if (modo === "transitiva") jogoTransitiva();
  if (modo === "equivalencia") jogoEquivalencia();

  drawShadowText("Clique nos pares corretos!", width / 2, height - 30, 16, color(200, 200, 200));

  if (mensagem) {
    let msgColor = mensagem.includes("✅") ? color(0, 255, 150) : color(255, 100, 100);
    drawShadowText(mensagem, width / 2, height - 60, 20, msgColor);
  }
  
  // Dica
  if (mostrarDica && !gameOver) {
    fill(0, 0, 0, 200);
    rect(0, 0, width, height);
    drawShadowText("💡 DICA", width/2, height/2 - 60, 24, color(255, 255, 100));
    
    let dicaTexto = "";
    if (modo === "reflexiva") dicaTexto = "Procure pares onde ambos elementos são iguais: (a,a)";
    else if (modo === "simetrica") dicaTexto = "Se existe (a,b), deve existir (b,a) também";
    else if (modo === "transitiva") dicaTexto = "Complete a cadeia: se (a,b) e (b,c), então (a,c)";
    else if (modo === "equivalencia") dicaTexto = "Calcule o resultado das operações e agrupe as que dão o mesmo número!";
    
    drawShadowText(dicaTexto, width/2, height/2 - 20, 16, color(255));
    drawShadowText("👆 Clique novamente no botão para fechar", width/2, height/2 + 20, 14, color(200));
  }
  
  // Game Over
  if (gameOver) {
    fill(0, 0, 0, 220);
    rect(0, 0, width, height);
    drawShadowText("💀 GAME OVER", width/2, height/2 - 60, 36, color(255, 100, 100));
    drawShadowText(`Pontuação Final: ${pontos}`, width/2, height/2 - 20, 20, color(255, 215, 0));
    drawShadowText(`Nível Alcançado: ${nivel}`, width/2, height/2, 18, color(255));
    drawShadowText(`Dicas Usadas: ${dicasUsadas}`, width/2, height/2 + 20, 16, color(200));
    drawShadowText("👆 Clique para voltar ao menu", width/2, height/2 + 60, 16, color(255, 255, 100));
  }
}

// === JOGOS ===
function jogoReflexiva() {
  if (mostrarTutorial) {
    tutorialReflexiva();
    return;
  }
  drawShadowText("🪞 Clique nos pares reflexivos (x,x)", width / 2, 60, 20, color(150, 200, 255));
  if (pares.length === 0) gerarParesReflexivos();
  mostrarPares();
}

function jogoSimetrica() {
  if (mostrarTutorial) {
    tutorialSimetrica();
    return;
  }
  drawShadowText("🤝 Clique nos pares simétricos", width / 2, 60, 20, color(255, 200, 150));
  if (pares.length === 0) gerarParesSimetricos();
  mostrarPares();
}

function jogoTransitiva() {
  if (mostrarTutorial) {
    tutorialTransitiva();
    return;
  }
  drawShadowText("📦 Clique no par que completa a transitividade", width / 2, 60, 20, color(200, 255, 150));
  if (pares.length === 0) gerarParesTransitivos();
  mostrarPares();
}

function jogoEquivalencia() {
  if (mostrarTutorial) {
    tutorialEquivalencia();
    return;
  }
  drawShadowText("👑 Agrupe os equivalentes", width / 2, 60, 20, color(255, 150, 200));
  if (pares.length === 0) gerarParesEquivalencia();
  mostrarPares();
}

function mostrarPares() {
  let cols = pares.length <= 6 ? 3 : 4;
  // Limitar crescimento para não sair do canvas
  let nivelLimitado = Math.min(nivel - 1, 5);
  let btnWidth = Math.min(100 + nivelLimitado * 25, 200);
  let btnHeight = Math.min(45 + nivelLimitado * 10, 75);
  let spacing = Math.min(70 + nivelLimitado * 10, 120);
  let fontSize = Math.min(10 + nivelLimitado * 1, 14);
  
  let horizontalSpacing = btnWidth + 15;
  let totalWidth = (cols - 1) * horizontalSpacing;
  let startX = (width - totalWidth) / 2;
  let startY = 110;
  
  for (let i = 0; i < pares.length; i++) {
    let col = i % cols;
    let row = floor(i / cols);
    let x = startX + col * horizontalSpacing;
    let y = startY + row * spacing;
    
    let isHover = mouseX > x - btnWidth/2 && mouseX < x + btnWidth/2 && mouseY > y - btnHeight/2 && mouseY < y + btnHeight/2;
    let isClicked = clickedIndex === i;
    let jaClicado = paresClicados.includes(i);
    
    let currentWidth = isHover && !jaClicado ? btnWidth + 5 : btnWidth;
    let currentHeight = isHover && !jaClicado ? btnHeight + 3 : btnHeight;
    if (isClicked) {
      currentWidth = btnWidth - 5;
      currentHeight = btnHeight - 3;
    }
    
    let btnColor = jaClicado ? color(80, 80, 80, 120) : color(100, 150, 200, 180);
    if (isHover && !jaClicado) btnColor = lerpColor(btnColor, color(255), 0.3);
    
    // Sombra
    fill(0, 0, 0, 100);
    rect(x - currentWidth/2 + 3, y - currentHeight/2 + 3, currentWidth, currentHeight, 10);
    
    // Botão principal
    fill(btnColor);
    stroke(jaClicado ? color(100) : color(255));
    strokeWeight(2);
    rect(x - currentWidth/2, y - currentHeight/2, currentWidth, currentHeight, 10);
    
    // Texto
    fill(jaClicado ? color(150) : color(255));
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(fontSize);
    text(pares[i].txt, x, y);
  }
}

// === GERADORES DE PARES ===
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function gerarParesReflexivos() {
  let opcoes = [
    [{ txt: "(1,1)", certo: true }, { txt: "(2,2)", certo: true }, { txt: "(3,3)", certo: true }, { txt: "(4,4)", certo: true }, { txt: "(1,2)", certo: false }, { txt: "(2,3)", certo: false }, { txt: "(3,4)", certo: false }, { txt: "(4,1)", certo: false }, { txt: "(2,4)", certo: false }, { txt: "(1,3)", certo: false }],
    [{ txt: "(a,a)", certo: true }, { txt: "(b,b)", certo: true }, { txt: "(x,x)", certo: true }, { txt: "(y,y)", certo: true }, { txt: "(a,b)", certo: false }, { txt: "(b,x)", certo: false }, { txt: "(x,y)", certo: false }, { txt: "(y,a)", certo: false }, { txt: "(a,x)", certo: false }, { txt: "(b,y)", certo: false }],
    [{ txt: "(🐶,🐶)", certo: true }, { txt: "(🐱,🐱)", certo: true }, { txt: "(🍎,🍎)", certo: true }, { txt: "(⭐,⭐)", certo: true }, { txt: "(🐶,🐱)", certo: false }, { txt: "(🐱,🍎)", certo: false }, { txt: "(🍎,⭐)", certo: false }, { txt: "(⭐,🐶)", certo: false }, { txt: "(🐶,🍎)", certo: false }, { txt: "(🐱,⭐)", certo: false }],
    [{ txt: "(1+1,3-1)", certo: true }, { txt: "(2×2,8÷2)", certo: true }, { txt: "(5-2,6÷2)", certo: true }, { txt: "(1+4,10÷2)", certo: true }, { txt: "(1+1,2×2)", certo: false }, { txt: "(3-1,8÷2)", certo: false }, { txt: "(5-2,1+4)", certo: false }, { txt: "(6÷2,10÷2)", certo: false }, { txt: "(2+3,3×2)", certo: false }, { txt: "(4-1,2+2)", certo: false }],
    [{ txt: "(2²,8÷2)", certo: true }, { txt: "(√9,6÷2)", certo: true }, { txt: "(1+1,4÷2)", certo: true }, { txt: "(3×3,18÷2)", certo: true }, { txt: "(2²,√9)", certo: false }, { txt: "(1+1,3×3)", certo: false }, { txt: "(8÷2,6÷2)", certo: false }, { txt: "(4÷2,18÷2)", certo: false }, { txt: "(2²,3×3)", certo: false }, { txt: "(√9,18÷2)", certo: false }]
  ];
  pares = shuffle(opcoes[Math.min(nivel - 1, opcoes.length - 1)]);
}

function gerarParesSimetricos() {
  let opcoes = [
    [{ txt: "(1,2)", certo: false }, { txt: "(2,3)", certo: false }, { txt: "(3,4)", certo: true }, { txt: "(4,3)", certo: true }, { txt: "(5,6)", certo: true }, { txt: "(6,5)", certo: true }, { txt: "(7,8)", certo: false }, { txt: "(8,9)", certo: false }, { txt: "(9,7)", certo: false }, { txt: "(1,5)", certo: false }],
    [{ txt: "({🐶,🐱},{🐭,🐹})", certo: true }, { txt: "({🐭,🐹},{🐶,🐱})", certo: true }, { txt: "({🍎,🍌},{🍊,🍇})", certo: false }, { txt: "({🍊,🍇},{🍓,🥝})", certo: false }, { txt: "({⭐,🌙},{☀️,🌈})", certo: true }, { txt: "({☀️,🌈},{⭐,🌙})", certo: true }, { txt: "({🎵,🎨},{🎭,🎪})", certo: true }, { txt: "({🎭,🎪},{🎵,🎨})", certo: true }, { txt: "({🚗,🚕},{🏠,🏢})", certo: false }, { txt: "({🌸,🌺},{🎮,🎯})", certo: false }],
    [{ txt: "({🐶,🐱,🐭},{🐹,🐰,🦊})", certo: true }, { txt: "({🐹,🐰,🦊},{🐶,🐱,🐭})", certo: true }, { txt: "({🍎,🍌,🍊},{🍇,🍓,🥝})", certo: false }, { txt: "({🍇,🍓,🥝},{🥭,🍑,🍒})", certo: false }, { txt: "({⭐,🌙,☀️},{🌈,⚡,🔥})", certo: true }, { txt: "({🌈,⚡,🔥},{⭐,🌙,☀️})", certo: true }, { txt: "({🎵,🎨,🎭},{🎪,🎯,🎲})", certo: true }, { txt: "({🎪,🎯,🎲},{🎵,🎨,🎭})", certo: true }, { txt: "({🚗,🚕,🚙},{🏠,🏢,🏰})", certo: false }, { txt: "({🌸,🌺,🌻},{🎮,🎯,🎲})", certo: false }],
    [{ txt: "({🐶,🐱,🐭,🐹},{🐰,🦊,🐺,🐻})", certo: true }, { txt: "({🐰,🦊,🐺,🐻},{🐶,🐱,🐭,🐹})", certo: true }, { txt: "({🍎,🍌,🍊,🍇},{🍓,🥝,🥭,🍑})", certo: false }, { txt: "({🍓,🥝,🥭,🍑},{🍒,🥥,🍍,🥑})", certo: false }, { txt: "({⭐,🌙,☀️,🌈},{⚡,🔥,❄️,🌊})", certo: true }, { txt: "({⚡,🔥,❄️,🌊},{⭐,🌙,☀️,🌈})", certo: true }, { txt: "({🎵,🎨,🎭,🎪},{🎯,🎲,🎮,🎸})", certo: true }, { txt: "({🎯,🎲,🎮,🎸},{🎵,🎨,🎭,🎪})", certo: true }, { txt: "({🚗,🚕,🚙,🚌},{🏠,🏢,🏰,🏭})", certo: false }, { txt: "({🌸,🌺,🌻,🌷},{🎮,🎯,🎲,🎪})", certo: false }]
  ];
  pares = shuffle(opcoes[Math.min(nivel - 1, opcoes.length - 1)]);
}

function gerarParesTransitivos() {
  let opcoes = [
    [{ txt: "Se (1,2) e (2,3): (1,3)", certo: true }, { txt: "Se (2,3) e (3,4): (2,4)", certo: true }, { txt: "Se (1,2) e (2,4): (1,4)", certo: true }, { txt: "Se (1,3) e (3,2): (1,2)", certo: false }, { txt: "Se (2,1) e (1,3): (2,3)", certo: false }, { txt: "Se (3,2) e (2,4): (3,4)", certo: false }, { txt: "Se (4,2) e (2,1): (4,1)", certo: false }, { txt: "Se (4,3) e (3,1): (4,1)", certo: false }, { txt: "Se (3,4) e (4,1): (3,1)", certo: false }, { txt: "Se (4,1) e (1,2): (4,2)", certo: false }],
    [{ txt: "Se (a,b) e (b,c): (a,c)", certo: true }, { txt: "Se (a,b) e (b,d): (a,d)", certo: true }, { txt: "Se (c,d) e (d,b): (c,b)", certo: true }, { txt: "Se (c,a) e (a,b): (c,b)", certo: false }, { txt: "Se (d,b) e (b,a): (d,a)", certo: false }, { txt: "Se (b,a) e (a,c): (b,c)", certo: false }, { txt: "Se (d,c) e (c,a): (d,a)", certo: false }, { txt: "Se (d,a) e (a,b): (d,b)", certo: false }, { txt: "Se (b,c) e (c,d): (b,d)", certo: false }, { txt: "Se (c,d) e (d,a): (c,a)", certo: false }],
    [{ txt: "Se (🐶,🐱) e (🐱,🐭): (🐶,🐭)", certo: true }, { txt: "Se (🐱,🐭) e (🐭,🐹): (🐱,🐹)", certo: true }, { txt: "Se (🐶,🐱) e (🐱,🐹): (🐶,🐹)", certo: true }, { txt: "Se (🐱,🐭) e (🐭,🐶): (🐱,🐶)", certo: false }, { txt: "Se (🐭,🐱) e (🐱,🐶): (🐭,🐶)", certo: false }, { txt: "Se (🦊,🐶) e (🐶,🐱): (🦊,🐱)", certo: false }, { txt: "Se (🐹,🐱) e (🐱,🐭): (🐹,🐭)", certo: false }, { txt: "Se (🦊,🐭) e (🐭,🐹): (🦊,🐹)", certo: false }, { txt: "Se (🐭,🐶) e (🐶,🐹): (🐭,🐹)", certo: false }, { txt: "Se (🐭,🐹) e (🐹,🐱): (🐭,🐱)", certo: false }],
    [{ txt: "Se (A→B) e (B→C): (A→C)", certo: true }, { txt: "Se (B→C) e (C→D): (B→D)", certo: true }, { txt: "Se (A→B) e (B→D): (A→D)", certo: true }, { txt: "Se (C→A) e (A→B): (C→B)", certo: false }, { txt: "Se (D→B) e (B→A): (D→A)", certo: false }, { txt: "Se (B→A) e (A→C): (B→C)", certo: false }, { txt: "Se (D→C) e (C→A): (D→A)", certo: false }, { txt: "Se (A→D) e (D→B): (A→B)", certo: false }, { txt: "Se (C→D) e (D→A): (C→A)", certo: false }, { txt: "Se (C→B) e (B→A): (C→A)", certo: false }],
    [{ txt: "Se (x<y) e (y<z): (x<z)", certo: true }, { txt: "Se (y<z) e (z<w): (y<w)", certo: true }, { txt: "Se (x<y) e (y<w): (x<w)", certo: true }, { txt: "Se (x>y) e (y>z): (x>z)", certo: false }, { txt: "Se (y>z) e (z>w): (y>w)", certo: false }, { txt: "Se (z>w) e (w>x): (z>x)", certo: false }, { txt: "Se (x=y) e (y=z): (x=z)", certo: false }, { txt: "Se (y=z) e (z=w): (y=w)", certo: false }, { txt: "Se (x≥z) e (z≥w): (x≥w)", certo: false }, { txt: "Se (w<y) e (y<x): (w<x)", certo: false }],
    [{ txt: "Se 1+1=2 e 2+2=4: 1+1+2=4", certo: true }, { txt: "Se 3-1=2 e 2×2=4: 3-1+2=4", certo: true }, { txt: "Se 2+1=3 e 3+1=4: 2+1+1=4", certo: true }, { txt: "Se 1+1=2 e 3-1=2: 1+1=3-1", certo: false }, { txt: "Se 2+2=4 e 2×2=4: 2+2=2×2", certo: false }, { txt: "Se 1+3=4 e 4+1=5: 1+3+1=5", certo: false }, { txt: "Se 2-1=1 e 1+2=3: 2-1+2=3", certo: false }, { txt: "Se 3+1=4 e 4-1=3: 3+1-1=3", certo: false }, { txt: "Se 2+3=5 e 5-2=3: 2+3-2=3", certo: false }, { txt: "Se 1+2=3 e 3-1=2: 1+2-1=2", certo: false }],
    [{ txt: "Se 2×2=4 e 4+1=5: 2×2+1=5", certo: true }, { txt: "Se 3+2=5 e 5-2=3: 3+2-2=3", certo: true }, { txt: "Se 2+2=4 e 4+1=5: 2+2+1=5", certo: true }, { txt: "Se 2×2=4 e 3+2=5: 2×2=3+2", certo: false }, { txt: "Se 4+1=5 e 5-2=3: 4+1=5-2", certo: false }, { txt: "Se 2+3=5 e 5+1=6: 2+3+1=6", certo: false }, { txt: "Se 4-1=3 e 3+2=5: 4-1+2=5", certo: false }, { txt: "Se 5+1=6 e 6-3=3: 5+1-3=3", certo: false }, { txt: "Se 3-2=1 e 1+4=5: 3-2+4=5", certo: false }, { txt: "Se 5-3=2 e 2+3=5: 5-3+3=5", certo: false }],
    [{ txt: "Se 2²=4 e 4+5=9: 2²+5=9", certo: true }, { txt: "Se 3×3=9 e 9÷3=3: 3×3÷3=3", certo: true }, { txt: "Se 2+2=4 e 4+5=9: 2+2+5=9", certo: true }, { txt: "Se 2²=4 e 3×3=9: 2²=3×3", certo: false }, { txt: "Se 4+5=9 e 9÷3=3: 4+5=9÷3", certo: false }, { txt: "Se 2+2=4 e 4-2=2: 2+2-2=2", certo: false }, { txt: "Se 3+3=6 e 6+3=9: 3+3+3=9", certo: false }, { txt: "Se 9-4=5 e 5+4=9: 9-4+4=9", certo: false }, { txt: "Se 3+6=9 e 9-3=6: 3+6-3=6", certo: false }, { txt: "Se 9-3=6 e 6÷2=3: 9-3÷2=3", certo: false }]
  ];
  pares = shuffle(opcoes[Math.min(nivel - 1, opcoes.length - 1)]);
}

function gerarParesEquivalencia() {
  let opcoes = [
    [{ txt: "1+1 ~ 4÷2", certo: true }, { txt: "1+2 ~ 6÷2", certo: true }, { txt: "4÷2 ~ 1+1", certo: true }, { txt: "6÷2 ~ 1+2", certo: true }, { txt: "2×1 ~ 8÷4", certo: true }, { txt: "1+1 ~ 1+2", certo: false }, { txt: "4÷2 ~ 6÷2", certo: false }, { txt: "1+1 ~ 6÷2", certo: false }, { txt: "4÷2 ~ 1+2", certo: false }, { txt: "2×1 ~ 1+2", certo: false }],
    [{ txt: "🐶 ~ 🐱", certo: true }, { txt: "🍎 ~ 🍌", certo: true }, { txt: "⭐ ~ 🌙", certo: true }, { txt: "🦊 ~ 🐶", certo: true }, { txt: "🍊 ~ 🍎", certo: true }, { txt: "☀️ ~ ⭐", certo: true }, { txt: "🐶 ~ 🍎", certo: false }, { txt: "🐱 ~ 🍌", certo: false }, { txt: "🦊 ~ ⭐", certo: false }, { txt: "🍊 ~ 🌙", certo: false }],
    [{ txt: "0 ~ 7", certo: true }, { txt: "1 ~ 8", certo: true }, { txt: "2 ~ 9", certo: true }, { txt: "14 ~ 0", certo: true }, { txt: "15 ~ 1", certo: true }, { txt: "16 ~ 2", certo: true }, { txt: "0 ~ 1", certo: false }, { txt: "7 ~ 8", certo: false }, { txt: "14 ~ 15", certo: false }, { txt: "2 ~ 3", certo: false }],
    [{ txt: "3 ≡ 8 (mod 5)", certo: true }, { txt: "7 ≡ 2 (mod 5)", certo: true }, { txt: "10 ≡ 0 (mod 5)", certo: true }, { txt: "15 ≡ 5 (mod 5)", certo: true }, { txt: "12 ≡ 7 (mod 5)", certo: true }, { txt: "3 ≡ 7 (mod 5)", certo: false }, { txt: "8 ≡ 2 (mod 5)", certo: false }, { txt: "10 ≡ 15 (mod 5)", certo: true }, { txt: "3 ≡ 2 (mod 5)", certo: false }, { txt: "7 ≡ 8 (mod 5)", certo: false }],
    [{ txt: "det=0 ~ det=0", certo: true }, { txt: "det=1 ~ det=1", certo: true }, { txt: "det=-1 ~ det=-1", certo: true }, { txt: "det=2 ~ det=2", certo: true }, { txt: "det=3 ~ det=3", certo: true }, { txt: "det=0 ~ det=1", certo: false }, { txt: "det=1 ~ det=-1", certo: false }, { txt: "det=2 ~ det=0", certo: false }, { txt: "det=-1 ~ det=2", certo: false }, { txt: "det=3 ~ det=1", certo: false }],
    [{ txt: "1+1 ~ 3-1", certo: true }, { txt: "3-1 ~ 4÷2", certo: true }, { txt: "1+1 ~ 4÷2", certo: true }, { txt: "2+2 ~ 1+3", certo: true }, { txt: "5-1 ~ 2×2", certo: true }, { txt: "1+1 ~ 2+2", certo: false }, { txt: "3-1 ~ 1+3", certo: false }, { txt: "4÷2 ~ 2+2", certo: false }, { txt: "1+1 ~ 5-2", certo: false }],
    [{ txt: "2+2 ~ 8÷2", certo: true }, { txt: "8÷2 ~ 2²", certo: true }, { txt: "2+2 ~ 2²", certo: true }, { txt: "1+3 ~ 5-1", certo: true }, { txt: "12÷3 ~ 2×2", certo: true }, { txt: "2+2 ~ 1+3", certo: false }, { txt: "8÷2 ~ 5-1", certo: false }, { txt: "2² ~ 1+3", certo: false }, { txt: "2+2 ~ 3+3", certo: false }],
    [{ txt: "3² ~ 18÷2", certo: true }, { txt: "18÷2 ~ 10-1", certo: true }, { txt: "3² ~ 10-1", certo: true }, { txt: "4+5 ~ 3×3", certo: true }, { txt: "27÷3 ~ 8+1", certo: true }, { txt: "3² ~ 4+5", certo: false }, { txt: "18÷2 ~ 3×3", certo: false }, { txt: "10-1 ~ 4+5", certo: false }, { txt: "3² ~ 2³", certo: false }]
  ];
  pares = shuffle(opcoes[Math.min(nivel - 1, opcoes.length - 1)]);
}

function mousePressed() {
  if (!modo) return;
  
  if (gameOver) {
    voltarMenu();
    return;
  }
  
  if (mostrarTutorial) {
    mostrarTutorial = false;
    timerAtivo = true;
    ultimoTempo = millis();
    return;
  }
  
  // Botão de dica
  let dicaX = 50, dicaY = 70;
  if (mouseX > dicaX - 30 && mouseX < dicaX + 30 && mouseY > dicaY - 15 && mouseY < dicaY + 15) {
    mostrarDica = !mostrarDica;
    dicasUsadas++;
    return;
  }
  
  let iClicado = -1;
  let cols = pares.length <= 6 ? 3 : 4;
  for (let i = 0; i < pares.length; i++) {
    let nivelLimitado = Math.min(nivel - 1, 5);
    let btnWidth = Math.min(100 + nivelLimitado * 25, 200);
    let btnHeight = Math.min(45 + nivelLimitado * 10, 75);
    let spacing = Math.min(70 + nivelLimitado * 10, 120);
    
    let horizontalSpacing = btnWidth + 15;
    let totalWidth = (cols - 1) * horizontalSpacing;
    let startX = (width - totalWidth) / 2;
    let startY = 130;
    
    let col = i % cols;
    let row = floor(i / cols);
    let x = startX + col * horizontalSpacing;
    let y = startY + row * spacing;
    
    if (mouseX > x - btnWidth/2 && mouseX < x + btnWidth/2 && mouseY > y - btnHeight/2 && mouseY < y + btnHeight/2) {
      iClicado = i;
    }
  }

  if (iClicado >= 0 && timerAtivo && !paresClicados.includes(iClicado)) {
    paresClicados.push(iClicado);
    clickedIndex = iClicado;
    setTimeout(() => clickedIndex = -1, 150);
    
    if (pares[iClicado].certo) {
      pontos += 10;
      acertos++;
      mensagem = `✅ Correto! +10 (${acertos}/3)`;
      if (somAcerto && somAcerto.isLoaded()) somAcerto.play();
      
      if (acertos >= 3) {
        acertos = 0;
        nivel++;
        pares = [];
        paresClicados = [];
        mensagem = `🎆 Nível ${nivel}! Novas perguntas!`;
        tempoRestante += 5;
      }
    } else {
      pontos -= 5;
      vidas--;
      mensagem = `❌ Errado! -5 | Vidas: ${vidas}`;
      if (somErro && somErro.isLoaded()) somErro.play();
      
      if (vidas <= 0) {
        gameOver = true;
        timerAtivo = false;
        mensagem = "💀 GAME OVER! Clique para voltar ao menu";
      }
    }
  }
}

// === TUTORIAIS ===
function tutorialReflexiva() {
  fill(0, 0, 0, 200);
  rect(0, 0, width, height);
  
  drawShadowText("🎓 TUTORIAL: RELAÇÃO REFLEXIVA", width/2, 80, 24, color(255, 215, 0));
  drawShadowText("Uma relação é reflexiva quando todo elemento", width/2, 120, 16, color(255));
  drawShadowText("se relaciona consigo mesmo: (a,a)", width/2, 140, 16, color(255));
  
  drawShadowText("✅ CORRETO: (1,1), (2,2), (x,x)", width/2, 180, 16, color(100, 255, 100));
  drawShadowText("❌ ERRADO: (1,2), (a,b), (x,y)", width/2, 200, 16, color(255, 100, 100));
  
  drawShadowText("👆 Clique para começar!", width/2, 250, 18, color(255, 255, 100));
}

function tutorialSimetrica() {
  fill(0, 0, 0, 200);
  rect(0, 0, width, height);
  
  drawShadowText("🎓 TUTORIAL: RELAÇÃO SIMÉTRICA", width/2, 80, 24, color(255, 215, 0));
  drawShadowText("Uma relação é simétrica quando se (a,b) existe,", width/2, 120, 16, color(255));
  drawShadowText("então (b,a) também deve existir", width/2, 140, 16, color(255));
  
  drawShadowText("✅ CORRETO: (1,2) E (2,1) juntos", width/2, 180, 16, color(100, 255, 100));
  drawShadowText("❌ ERRADO: (1,2) sem (2,1)", width/2, 200, 16, color(255, 100, 100));
  
  drawShadowText("👆 Clique para começar!", width/2, 250, 18, color(255, 255, 100));
}

function tutorialTransitiva() {
  fill(0, 0, 0, 200);
  rect(0, 0, width, height);
  
  drawShadowText("🎓 TUTORIAL: RELAÇÃO TRANSITIVA", width/2, 80, 24, color(255, 215, 0));
  drawShadowText("Se (a,b) e (b,c) existem, então (a,c)", width/2, 120, 16, color(255));
  drawShadowText("também deve existir para ser transitiva", width/2, 140, 16, color(255));
  
  drawShadowText("✅ EXEMPLO: (1,2) + (2,3) = (1,3)", width/2, 180, 16, color(100, 255, 100));
  drawShadowText("Clique nos pares que completam a cadeia!", width/2, 200, 16, color(255, 255, 100));
  
  drawShadowText("👆 Clique para começar!", width/2, 250, 18, color(255, 255, 100));
}

function tutorialEquivalencia() {
  fill(0, 0, 0, 200);
  rect(0, 0, width, height);
  
  drawShadowText("🎓 TUTORIAL: RELAÇÃO DE EQUIVALÊNCIA", width/2, 60, 24, color(255, 215, 0));
  drawShadowText("Elementos são equivalentes quando têm algo em comum.", width/2, 100, 16, color(255));
  drawShadowText("Exemplo: Operações com o MESMO RESULTADO", width/2, 120, 16, color(255, 255, 100));
  
  drawShadowText("Grupo A (resultado = 2): 1+1, 4÷2", width/2, 150, 14, color(150, 255, 150));
  drawShadowText("Grupo B (resultado = 3): 1+2, 6÷2", width/2, 170, 14, color(150, 255, 150));
  
  drawShadowText("✅ CORRETO: 1+1 ~ 4÷2 (ambos = 2)", width/2, 200, 14, color(100, 255, 100));
  drawShadowText("✅ CORRETO: 1+2 ~ 6÷2 (ambos = 3)", width/2, 220, 14, color(100, 255, 100));
  drawShadowText("❌ ERRADO: 1+1 ~ 1+2 (2 ≠ 3)", width/2, 240, 14, color(255, 100, 100));
  
  drawShadowText("👆 Clique para começar!", width/2, 280, 18, color(255, 255, 100));
}



function drawShadowText(txt, x, y, size, col) {
  textAlign(CENTER, CENTER);
  textSize(size);
  // Sombra
  fill(0, 0, 0, 150);
  text(txt, x + 2, y + 2);
  // Texto principal
  fill(col);
  text(txt, x, y);
}
