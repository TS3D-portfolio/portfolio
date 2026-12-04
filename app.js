// Portfólio TS3D — monta a galeria a partir de galeria.json (gerado por scripts/processar.py).
// Home: uma linha por categoria. Clicar num item abre #/Categoria/Item com todas as fotos e o info.md.

const elCategorias = document.getElementById('categorias');
const elItemView = document.getElementById('item-view');
const secoesHome = ['.hero', '#trabalhos', '#sobre', '#contato'].map((s) => document.querySelector(s));

const lightbox = document.getElementById('lightbox');
const lbConteudo = lightbox.querySelector('.lightbox-conteudo');
const lbContador = lightbox.querySelector('.lightbox-contador');

let galeria = { categorias: [] };
let itensPorId = new Map();
let midiasAbertas = [];
let indiceAtual = 0;

// Codifica cada parte do caminho (pastas com espaço e acento)
const urlDe = (caminho) => caminho.split('/').map(encodeURIComponent).join('/');
const rotaDe = (id) => '#/' + id.split('/').map(encodeURIComponent).join('/');

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// modo: 'miniatura' (estático, para cards), 'gif' (roda sozinho, mudo, em loop) ou 'completo' (lightbox, com controles)
function urlYoutube(id, controles) {
  const p = new URLSearchParams({
    autoplay: 1, mute: 1, loop: 1, playlist: id, playsinline: 1, rel: 0, modestbranding: 1,
    controls: controles ? 1 : 0, disablekb: controles ? 0 : 1,
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${p}`;
}

function criarMidia(midia, { modo = 'miniatura', alt = '' } = {}) {
  if (midia.tipo === 'youtube') {
    if (modo === 'miniatura') {
      const img = document.createElement('img');
      img.src = `https://i.ytimg.com/vi/${midia.id}/hqdefault.jpg`;
      img.alt = alt;
      img.loading = 'lazy';
      return img;
    }
    const f = document.createElement('iframe');
    f.src = urlYoutube(midia.id, modo === 'completo');
    f.title = alt || 'Vídeo';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.loading = modo === 'gif' ? 'lazy' : 'eager';
    f.className = midia.vertical ? 'yt vertical' : 'yt horizontal';
    return f;
  }
  if (midia.tipo === 'video') {
    const v = document.createElement('video');
    v.src = urlDe(midia.src);
    v.preload = 'metadata';
    v.playsInline = true;
    v.muted = true;
    if (modo === 'gif') { v.autoplay = true; v.loop = true; }
    if (modo === 'miniatura') v.src += '#t=0.5';
    if (modo === 'completo') { v.controls = true; v.autoplay = true; v.loop = true; }
    return v;
  }
  const img = document.createElement('img');
  img.src = urlDe(midia.src);
  img.alt = alt;
  if (modo !== 'completo') img.loading = 'lazy';
  if (midia.w && midia.h) { img.width = midia.w; img.height = midia.h; }
  return img;
}

function contarMidias(item) {
  const fotos = item.midias.filter((m) => m.tipo === 'foto').length;
  const videos = item.midias.length - fotos;
  const partes = [];
  if (fotos) partes.push(`${fotos} foto${fotos > 1 ? 's' : ''}`);
  if (videos) partes.push(`${videos} vídeo${videos > 1 ? 's' : ''}`);
  return partes.join(' · ');
}

// ---------- Home ----------
function montarHome() {
  elCategorias.innerHTML = '';
  if (!galeria.categorias.length) {
    elCategorias.append(criar('p', 'status', 'Novos trabalhos serão adicionados em breve.'));
    return;
  }

  galeria.categorias.forEach((cat) => {
    const bloco = criar('section', 'categoria');
    const topo = criar('div', 'categoria-topo');
    const titulo = criar('h3', 'categoria-nome', cat.nome);
    titulo.append(criar('span', 'categoria-qtd', ` ${cat.itens.length}`));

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
      const capa = criar('div', 'card-capa');
      capa.append(criarMidia(item.capa, { alt: item.nome }));
      if (item.capa.tipo !== 'foto') capa.append(criar('span', 'play', '▶'));
      card.append(capa, criar('h4', 'card-nome', item.nome), criar('p', 'card-qtd', contarMidias(item)));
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

// ---------- Página do item ----------
function mostrarItem(item) {
  document.getElementById('item-categoria').textContent = item.id.split('/')[0].toUpperCase();
  document.getElementById('item-nome').textContent = item.nome;
  document.title = `${item.nome} | TS3D`;

  const elMidias = document.getElementById('item-midias');
  elMidias.innerHTML = '';
  const total = item.midias.length;
  const ehVideo = (m) => m.tipo !== 'foto';

  const bloco = (midia, i, classe, modo) => {
    const el = criar('div', `bloco ${classe}`);
    const alt = `${item.nome} — ${i + 1}`;
    el.append(criarMidia(midia, { modo, alt }));
    const abrir = criar('button', 'abrir');
    abrir.type = 'button';
    abrir.setAttribute('aria-label', `Ampliar ${ehVideo(midia) ? 'vídeo' : 'foto'} ${i + 1} de ${total}`);
    abrir.addEventListener('click', () => abrirLightbox(item.midias, i, item.nome));
    el.append(abrir);
    return el;
  };

  // 1) destaque
  elMidias.append(bloco(item.midias[0], 0, 'destaque', ehVideo(item.midias[0]) ? 'gif' : 'miniatura'));

  // 2) faixa de vídeos rodando como GIF
  const videos = item.midias.map((m, i) => [m, i]).filter(([m, i]) => i > 0 && ehVideo(m));
  if (videos.length) {
    const faixa = criar('div', 'faixa-videos');
    videos.forEach(([m, i]) => faixa.append(bloco(m, i, 'video-tile', 'gif')));
    elMidias.append(faixa);
  }

  // 3) grade com as demais fotos
  const fotos = item.midias.map((m, i) => [m, i]).filter(([m, i]) => i > 0 && !ehVideo(m));
  if (fotos.length) {
    const grade = criar('div', 'grade-fotos');
    fotos.forEach(([m, i]) => grade.append(bloco(m, i, 'miniatura', 'miniatura')));
    elMidias.append(grade);
  }

  const elInfo = document.getElementById('item-info');
  elInfo.innerHTML = item.info || '';
  elInfo.hidden = !item.info;
  elItemView.classList.toggle('sem-info', !item.info);
}

function rotear() {
  const hash = location.hash;
  if (hash.startsWith('#/')) {
    const id = hash.slice(2).split('/').map(decodeURIComponent).join('/').normalize('NFC');
    const item = itensPorId.get(id);
    if (item) {
      secoesHome.forEach((s) => { s.hidden = true; });
      elItemView.hidden = false;
      mostrarItem(item);
      window.scrollTo(0, 0);
      return;
    }
  }
  const estavaNoItem = !elItemView.hidden;
  elItemView.hidden = true;
  secoesHome.forEach((s) => { s.hidden = false; });
  document.title = 'TS3D | Portfólio';
  window.dispatchEvent(new Event('resize')); // recalcula as setas das linhas
  const alvo = hash.length > 1 && !hash.startsWith('#/') ? document.getElementById(hash.slice(1)) : null;
  if (alvo) alvo.scrollIntoView();
  else if (estavaNoItem) document.getElementById('trabalhos').scrollIntoView();
}

// ---------- Lightbox ----------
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
// deslizar no celular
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
  itensPorId = new Map(galeria.categorias.flatMap((c) => c.itens.map((i) => [i.id.normalize('NFC'), i])));
  montarHome();
  rotear();
}

window.addEventListener('hashchange', rotear);
iniciar();
