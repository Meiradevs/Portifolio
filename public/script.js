document.documentElement.classList.add('js');
document.getElementById('ano').textContent = new Date().getFullYear();

// Menu no celular
const botao = document.querySelector('.menu-botao');
const menu = document.getElementById('menu');
function abrirMenu(abrir) {
  menu.classList.toggle('aberto', abrir);
  botao.setAttribute('aria-expanded', String(abrir));
}
botao.addEventListener('click', () => abrirMenu(!menu.classList.contains('aberto')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirMenu(false); });

// Foto: só aparece se o arquivo img/perfil.jpg existir
const foto = document.querySelector('.foto');
const imagem = foto.querySelector('img');
function mostrarFoto() {
  foto.hidden = false;
  document.querySelector('.sobre-grade').classList.add('com-foto');
}
if (imagem.complete) {
  if (imagem.naturalWidth) mostrarFoto();
} else {
  imagem.addEventListener('load', mostrarFoto);
}

// Projetos (a lista fica em projetos.js)
// Se houver erro de digitação lá, o resto do site continua funcionando
const projetos = typeof PROJETOS === 'undefined' ? [] : PROJETOS;
const secao = document.getElementById('projetos');
const lista = document.getElementById('lista-projetos');
function criar(tag, atributos = {}, texto = '') {
  const el = Object.assign(document.createElement(tag), atributos);
  if (texto) el.textContent = texto;
  return el;
}
projetos.forEach((p) => {
  const item = criar('li');
  if (p.imagem) item.append(criar('img', { src: p.imagem, alt: `Tela do projeto ${p.nome}`, loading: 'lazy' }));
  item.append(criar('h3', {}, p.nome), criar('p', {}, p.descricao));
  [[p.site, 'Ver site'], [p.codigo, 'Ver código']].forEach(([url, rotulo]) => {
    if (url) item.append(criar('a', { href: url, target: '_blank', rel: 'noopener' }, rotulo));
  });
  lista.append(item);
});
secao.hidden = projetos.length === 0;
document.querySelector('[data-link-projetos]').hidden = projetos.length === 0;
// A seção é montada depois do carregamento, então reposiciona links diretos (#contato etc.)
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
