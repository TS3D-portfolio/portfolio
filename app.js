// Portfólio TS3D — monta o site a partir de galeria.json (gerado por scripts/processar.py).
// Home: polaroides, uma linha por categoria e uma peça em destaque.
// Clicar numa peça abre #/Categoria/Item com todas as fotos, vídeos e o info.md.

const $ = (id) => document.getElementById(id);
const elCategorias = $('categorias');
const elDestaque = $('destaque');
const elItemView = $('item-view');
const secoesHome = [$('inicio'), $('trabalhos')];

const lightbox = $('lightbox');
const lbConteudo = lightbox.querySelector('.lightbox-conteudo');
const lbContador = lightbox.querySelector('.lightbox-contador');

let galeria = { categorias: [] };
let itensPorId = new Map();
let temDestaque = false;
let midiasAbertas = [];
let indiceAtual = 0;

// ---------- utilidades ----------
const urlDe = (caminho) => caminho.split('/').map(encodeURIComponent).join('/');
const rotaDe = (id) => '#/' + id.split('/').map(encodeURIComponent).join('/');
const todosItens = () => galeria.categorias.flatMap((c) => c.itens);

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function urlYoutube(id, controles) {
  const p = new URLSearchParams({
    autoplay: 1, mute: 1, loop: 1, playlist: id, playsinline: 1, rel: 0, modestbranding: 1,
    controls: controles ? 1 : 0, disablekb: controles ? 0 : 1,
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${p}`;
}

// modo: 'miniatura' (estático), 'gif' (roda sozinho, mudo, em loop) ou 'completo' (lightbox)
function criarMidia(midia, { modo = 'miniatura', alt = '' } = {}) {
  if (midia.tipo === 'youtube') {
    if (modo === 'miniatura') {
      const img = criar('img');
      img.src = `https://i.ytimg.com/vi/${midia.id}/hqdefault.jpg`;
      img.alt = alt;
      img.loading = 'lazy';
      return img;
    }
    const f = criar('iframe', midia.vertical ? 'yt vertical' : 'yt horizontal');
    f.src = urlYoutube(midia.id, modo === 'completo');
    f.title = alt || 'Vídeo';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.loading = modo === 'gif' ? 'lazy' : 'eager';
    return f;
  }
  if (midia.tipo === 'video') {
    const v = criar('video');
    v.src = urlDe(midia.src) + (modo === 'miniatura' ? '#t=0.5' : '');
    v.preload = 'metadata';
    v.playsInline = true;
    v.muted = true;
    if (modo !== 'miniatura') { v.autoplay = true; v.loop = true; }
    if (modo === 'completo') v.controls = true;
    return v;
  }
  const img = criar('img');
  img.src = urlDe(midia.src);
  img.alt = alt;
  if (modo !== 'completo') img.loading = 'lazy';
  if (midia.w && midia.h) { img.width = midia.w; img.height = midia.h; }
  return img;
}

function fotoReal(item, classe = 'foto-real') {
  const el = criar('span', classe);
  const img = criarMidia(item.real, { alt: `Foto real que deu origem a ${item.nome}` });
  el.append(img);
  return el;
}

// ---------- Home ----------
function montarPolaroides() {
  const el = $('polaroides');
  el.innerHTML = '';
  // uma peça de cada categoria, em rodízio, até 3
  const filas = galeria.categorias.map((c) => [...c.itens]);
  const escolhidos = [];
  while (escolhidos.length < 3 && filas.some((f) => f.length)) {
    filas.forEach((f) => { if (f.length && escolhidos.length < 3) escolhidos.push(f.shift()); });
  }
  escolhidos.forEach((item) => {
    const a = criar('a', 'polaroide');
    a.href = rotaDe(item.id);
    a.append(criar('span', 'fita'), criarMidia(item.capa, { alt: item.nome }), criar('span', '', item.nome));
    a.querySelector('.fita').setAttribute('aria-hidden', 'true');
    el.append(a);
  });
}

function montarCategorias() {
  elCategorias.innerHTML = '';
  if (!galeria.categorias.length) {
    elCategorias.append(criar('p', 'status', 'Novos trabalhos serão adicionados em breve.'));
    return;
  }
  galeria.categorias.forEach((cat) => {
    const bloco = criar('section', 'categoria');
    const topo = criar('div', 'categoria-topo');
    const titulo = criar('h3', 'categoria-nome', cat.nome);
    titulo.append(criar('span', 'categoria-qtd', `· ${cat.itens.length}`));

    const setas = criar('div', 'setas');
    const btnEsq = criar('button', 'seta', '‹');
    const btnDir = criar('button', 'seta', '›');
    btnEsq.type = btnDir.type = 'button';
    btnEsq.setAttribute('aria-label', `Rolar ${cat.nome} para a esquerda`);
    btnDir.setAttribute('aria-label', `Rolar ${cat.nome} para a direita`);
    setas.append(btnEsq, btnDir);
    topo.append(titulo, setas);

    const linha = criar('div', 'linha');
    cat.itens.forEach((item) => {
      const card = criar('a', 'card');
      card.href = rotaDe(item.id);
      const foto = criar('div', 'card-foto com-real');
      foto.append(criarMidia(item.capa, { alt: item.nome }));
      if (item.capa.tipo !== 'foto') foto.append(criar('span', 'play', '▶'));
      if (item.real) foto.append(fotoReal(item));
      card.append(foto, criar('p', 'card-nome', item.nome), criar('p', 'card-ver', 'ver o processo →'));
      linha.append(card);
    });

    const rolar = (dir) => linha.scrollBy({ left: dir * linha.clientWidth * 0.85, behavior: 'smooth' });
    btnEsq.addEventListener('click', () => rolar(-1));
    btnDir.addEventListener('click', () => rolar(1));
    const atualizarSetas = () => {
      const sobra = linha.scrollWidth - linha.clientWidth;
      setas.hidden = sobra < 4;
      btnEsq.disabled = linha.scrollLeft < 4;
      btnDir.disabled = linha.scrollLeft > sobra - 4;
    };
    linha.addEventListener('scroll', atualizarSetas, { passive: true });
    window.addEventListener('resize', atualizarSetas);
    requestAnimationFrame(atualizarSetas);

    bloco.append(topo, linha);
    elCategorias.append(bloco);
  });
}

function montarDestaque() {
  // prefere peças com foto real; entre elas, a de ficha mais completa (empate: sorteio)
  const itens = todosItens().filter((i) => i.capa.tipo === 'foto');
  const pool = itens.some((i) => i.real) ? itens.filter((i) => i.real) : itens.filter((i) => i.campos.length);
  if (!pool.length) { temDestaque = false; return; }
  const max = Math.max(...pool.map((i) => i.campos.length));
  const topo = pool.filter((i) => i.campos.length === max);
  const item = topo[Math.floor(Math.random() * topo.length)];

  elDestaque.innerHTML = '';
  const fotos = criar('div', 'destaque-fotos');
  const principal = criar('figure', 'principal');
  principal.append(criarMidia(item.capa, { alt: item.nome }));
  fotos.append(principal);
  if (item.real) {
    const chegou = criar('figure', 'chegou');
    chegou.append(criarMidia(item.real, { alt: `Foto real que deu origem a ${item.nome}` }), criar('figcaption', '', 'a foto que chegou'));
    fotos.append(chegou);
  }

  const texto = criar('div', 'destaque-texto');
  texto.append(
    criar('p', 'manuscrito', 'peça em destaque'),
    criar('h2', '', item.nome),
    criar('p', '', 'Cada peça tem uma página com as fotos do processo e a ficha da impressão.'),
  );
  if (item.campos.length) {
    const dl = criar('dl', 'ficha');
    item.campos.slice(0, 4).forEach((c) => {
      const d = criar('div');
      d.append(criar('dt', '', c.rotulo), criar('dd', '', c.valor));
      dl.append(d);
    });
    texto.append(dl);
  }
  const btn = criar('a', 'btn', 'Ver a peça completa');
  btn.href = rotaDe(item.id);
  texto.append(btn);

  elDestaque.append(fotos, texto);
  temDestaque = true;
}

// ---------- Página do item ----------
function mostrarItem(item) {
  $('item-categoria').textContent = item.id.split('/')[0].toLowerCase();
  $('item-nome').textContent = item.nome;
  document.title = `${item.nome} | TS3D`;

  const elMidias = $('item-midias');
  elMidias.innerHTML = '';
  const total = item.midias.length;
  const ehVideo = (m) => m.tipo !== 'foto';
  const idxReal = item.real ? item.midias.findIndex((m) => m.src === item.real.src) : -1;

  const botaoAbrir = (i, rotulo) => {
    const b = criar('button', 'abrir');
    b.type = 'button';
    b.setAttribute('aria-label', rotulo || `Ampliar ${ehVideo(item.midias[i]) ? 'vídeo' : 'foto'} ${i + 1} de ${total}`);
    b.addEventListener('click', () => abrirLightbox(item.midias, i, item.nome));
    return b;
  };
  const bloco = (midia, i, classe, modo) => {
    const el = criar('div', `bloco ${classe}`);
    el.append(criarMidia(midia, { modo, alt: `${item.nome} — ${i + 1}` }), botaoAbrir(i));
    return el;
  };

  // 1) peça em destaque, com a foto real sobreposta
  const principal = bloco(item.midias[0], 0, 'destaque-item', ehVideo(item.midias[0]) ? 'gif' : 'miniatura');
  if (idxReal > 0) {
    const real = criar('button', 'foto-real');
    real.type = 'button';
    real.setAttribute('aria-label', 'Ampliar a foto real que deu origem à peça');
    real.append(criarMidia(item.real, { alt: '' }), criar('span', '', 'a foto que chegou'));
    real.addEventListener('click', () => abrirLightbox(item.midias, idxReal, item.nome));
    principal.append(real);
  }
  elMidias.append(principal);

  // 2) vídeos rodando como GIF
  const resto = item.midias.map((m, i) => [m, i]).filter(([, i]) => i > 0 && i !== idxReal);
  const videos = resto.filter(([m]) => ehVideo(m));
  if (videos.length) {
    const faixa = criar('div', 'faixa-videos');
    videos.forEach(([m, i]) => faixa.append(bloco(m, i, 'video-tile', 'gif')));
    elMidias.append(faixa);
  }

  // 3) demais fotos do processo
  const fotos = resto.filter(([m]) => !ehVideo(m));
  if (fotos.length) {
    const grade = criar('div', 'grade-fotos');
    fotos.forEach(([m, i]) => grade.append(bloco(m, i, 'miniatura', 'miniatura')));
    elMidias.append(grade);
  }

  const elInfo = $('item-info');
  elInfo.innerHTML = item.info || '';
  elInfo.hidden = !item.info;
  elItemView.classList.toggle('sem-info', !item.info);
}

// ---------- Rotas ----------
function rotear() {
  const hash = location.hash;
  if (hash.startsWith('#/')) {
    const id = hash.slice(2).split('/').map(decodeURIComponent).join('/').normalize('NFC');
    const item = itensPorId.get(id);
    if (item) {
      secoesHome.forEach((s) => { s.hidden = true; });
      elDestaque.hidden = true;
      elItemView.hidden = false;
      mostrarItem(item);
      window.scrollTo(0, 0);
      return;
    }
  }
  const estavaNoItem = !elItemView.hidden;
  elItemView.hidden = true;
  secoesHome.forEach((s) => { s.hidden = false; });
  elDestaque.hidden = !temDestaque;
  $('menu-destaque').hidden = !temDestaque;
  document.title = 'TS3D | Portfólio';
  window.dispatchEvent(new Event('resize')); // recalcula as setas das linhas
  const alvo = hash.length > 1 && !hash.startsWith('#/') ? document.getElementById(hash.slice(1)) : null;
  if (alvo) alvo.scrollIntoView();
  else if (estavaNoItem) $('trabalhos').scrollIntoView();
}

// ---------- Visualização ampliada ----------
function abrirLightbox(midias, indice, nome) {
  midiasAbertas = midias.map((m, i) => ({ ...m, alt: `${nome} — ${i + 1}` }));
  mostrarNoLightbox(indice);
  if (!lightbox.open) lightbox.showModal();
}

function mostrarNoLightbox(indice) {
  const total = midiasAbertas.length;
  indiceAtual = (indice + total) % total;
  const midia = midiasAbertas[indiceAtual];
  lbConteudo.innerHTML = '';
  lbConteudo.append(criarMidia(midia, { modo: 'completo', alt: midia.alt }));
  lbContador.textContent = total > 1 ? `${indiceAtual + 1} / ${total}` : '';
  lightbox.classList.toggle('unica', total < 2);
}

lightbox.querySelector('.anterior').addEventListener('click', () => mostrarNoLightbox(indiceAtual - 1));
lightbox.querySelector('.proximo').addEventListener('click', () => mostrarNoLightbox(indiceAtual + 1));
lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (e) => { if (e.target === lightbox || e.target === lbConteudo) lightbox.close(); });
lightbox.addEventListener('close', () => { lbConteudo.innerHTML = ''; });
document.addEventListener('keydown', (e) => {
  if (!lightbox.open) return;
  if (e.key === 'ArrowLeft') mostrarNoLightbox(indiceAtual - 1);
  if (e.key === 'ArrowRight') mostrarNoLightbox(indiceAtual + 1);
});
let toqueX = null;
lightbox.addEventListener('touchstart', (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', (e) => {
  if (toqueX === null) return;
  const dx = e.changedTouches[0].clientX - toqueX;
  if (Math.abs(dx) > 50) mostrarNoLightbox(indiceAtual + (dx < 0 ? 1 : -1));
  toqueX = null;
});

// ---------- Início ----------
async function iniciar() {
  try {
    const resp = await fetch('galeria.json', { cache: 'no-cache' });
    if (!resp.ok) throw new Error(resp.status);
    galeria = await resp.json();
  } catch (erro) {
    console.error('Não foi possível carregar galeria.json', erro);
  }
  galeria.categorias.forEach((c) => c.itens.forEach((i) => { i.campos = i.campos || []; }));
  itensPorId = new Map(todosItens().map((i) => [i.id.normalize('NFC'), i]));
  montarPolaroides();
  montarCategorias();
  montarDestaque();
  rotear();
}

window.addEventListener('hashchange', rotear);
iniciar();
