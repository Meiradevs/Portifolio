// Pinguim que anda atrás do cursor. No celular, ele vai até onde você tocar.
(() => {
  const pinguim = document.getElementById('pinguim');
  const botao = document.getElementById('botao-pinguim');
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  if (semMovimento.matches) return; // respeita quem desativa animações no sistema

  const VELOCIDADE = 190;      // pixels por segundo (aumente para ele correr mais)
  const TEMPO_FELIZ = 3000;    // quanto tempo ele comemora, em milissegundos

  let x, y, alvo = null, cursor = null;
  let quadro = null, antes = 0, relogio = null;
  let ligado = true;
  try { ligado = localStorage.getItem('pinguim') !== 'nao'; } catch (e) { /* sem armazenamento */ }

  const limitar = (v, min, max) => Math.min(Math.max(v, min), max);
  const desenhar = () => { pinguim.style.transform = `translate(${x}px, ${y}px)`; };
  const humor = (classe) => {
    pinguim.classList.toggle('andando', classe === 'andando');
    pinguim.classList.toggle('feliz', classe === 'feliz');
  };

  // Para um pouco ao lado do cursor, para não tampar o que você vai clicar
  function irAte(cx, cy) {
    cursor = { cx, cy };
    const w = pinguim.offsetWidth, h = pinguim.offsetHeight;
    const larguraTela = document.documentElement.clientWidth;
    let ax = cx + 14, ay = cy + 10;
    if (ax + w > larguraTela) ax = cx - w - 14;
    if (ay + h > innerHeight) ay = cy - h - 10;
    alvo = { x: limitar(ax, 0, larguraTela - w), y: limitar(ay, 0, innerHeight - h) };
    // já está comemorando e o cursor mexeu só um pouquinho: continua parado
    if (pinguim.classList.contains('feliz') && Math.hypot(alvo.x - x, alvo.y - y) < 40) return;
    clearTimeout(relogio);
    if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(andar); }
  }

  function andar(agora) {
    const dt = limitar((agora - antes) / 1000, 0, 0.05);
    antes = agora;
    const dx = alvo.x - x, dy = alvo.y - y;
    const distancia = Math.hypot(dx, dy);
    const passo = VELOCIDADE * dt;
    if (distancia <= Math.max(passo, 1)) {
      x = alvo.x; y = alvo.y; desenhar();
      quadro = null;
      humor('feliz');
      relogio = setTimeout(() => humor('parado'), TEMPO_FELIZ);
      return;
    }
    x += (dx / distancia) * passo;
    y += (dy / distancia) * passo;
    pinguim.classList.toggle('virado', dx < 0);
    humor('andando');
    desenhar();
    quadro = requestAnimationFrame(andar);
  }

  function parar() {
    cancelAnimationFrame(quadro);
    clearTimeout(relogio);
    quadro = null;
    humor('parado');
  }

  function mostrar(sim) {
    ligado = sim;
    pinguim.hidden = !sim;
    botao.textContent = sim ? 'Esconder pinguim' : 'Chamar pinguim';
    botao.setAttribute('aria-pressed', String(sim));
    if (!sim) { parar(); return; }
    // começa no canto de baixo, à direita
    x = document.documentElement.clientWidth - pinguim.offsetWidth - 16;
    y = innerHeight - pinguim.offsetHeight - 16;
    desenhar();
  }

  addEventListener('pointermove', (e) => { if (ligado && e.pointerType !== 'touch') irAte(e.clientX, e.clientY); });
  addEventListener('pointerdown', (e) => { if (ligado && e.target !== botao) irAte(e.clientX, e.clientY); });
  addEventListener('resize', () => { if (ligado && cursor) irAte(cursor.cx, cursor.cy); });

  botao.hidden = false;
  botao.addEventListener('click', () => {
    mostrar(!ligado);
    try { localStorage.setItem('pinguim', ligado ? 'sim' : 'nao'); } catch (e) { /* sem armazenamento */ }
  });
  mostrar(ligado);
})();
