/* Golden Pro — painel de detalhes dos modelos (estilo vitrine).
   Só descreve o que aparece nas fotos. Dados técnicos (potência, bateria,
   conexões) não entram aqui: o painel orienta a consultar a equipe. */
const GP_MODELS = {
  powerbox: {
    kicker: 'Boombox',
    title: 'Power Box II',
    colors: [
      { name: 'Preta', swatch: '#1b1b1b', img: 'assets/p1.png' },
      { name: 'Azul', swatch: '#1e3a78', img: 'assets/p8.png' },
    ],
    features: [
      'Alça em corda trançada para carregar na mão',
      'Anéis de luz colorida nas laterais',
      'Controles e arco iluminado no topo',
    ],
  },
  torre: {
    kicker: 'Caixa torre',
    title: 'Caixa torre',
    colors: [
      { name: 'Laranja', swatch: '#f07a12', img: 'assets/p2.png' },
      { name: 'Verde-limão', swatch: '#b9e21c', img: 'assets/p5.png' },
      { name: 'Laranja no tripé', swatch: 'linear-gradient(135deg,#f07a12 50%,#555 50%)', img: 'assets/p3.png' },
      { name: 'Verde-limão no tripé', swatch: 'linear-gradient(135deg,#b9e21c 50%,#555 50%)', img: 'assets/p4.png' },
    ],
    features: [
      'Grade frontal em malha com luz colorida por trás',
      'Alça e controles no topo',
      'Pode ser usada no chão ou montada em tripé',
    ],
  },
  powerbass: {
    kicker: 'Boombox',
    title: 'Power Bass 17',
    colors: [{ name: 'Preta', swatch: '#1b1b1b', img: 'assets/powerbass17.webp' }],
    features: [
      'Corpo cilíndrico revestido em tecido',
      'Alça superior para transporte',
      'Painel de controles no topo',
    ],
  },
};

function initProductDialog({ animated, getLenis }) {
  const dlg = document.getElementById('productDialog');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const $ = s => dlg.querySelector(s);
  const img = $('.pd-img'), title = $('.pd-title'), kicker = $('.pd-kicker');
  const colorsBox = $('.pd-colors'), colorName = $('.pd-color-name'), list = $('.pd-list');
  const sheet = $('.pd-sheet');
  let opener = null, closing = false;

  function showColor(model, i) {
    const c = model.colors[i];
    colorsBox.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    colorName.textContent = 'Cor: ' + c.name;
    img.alt = `${model.title} — ${c.name.toLowerCase()}`;
    if (animated && img.getAttribute('src')) {
      gsap.to(img, { opacity: 0, scale: 0.94, duration: 0.18, onComplete: () => {
        img.src = c.img;
        gsap.to(img, { opacity: 1, scale: 1, duration: 0.35, ease: 'power3.out' });
      } });
    } else img.src = c.img;
  }

  function fill(model) {
    kicker.textContent = model.kicker;
    title.textContent = model.title;
    list.innerHTML = '';
    model.features.forEach(f => { const li = document.createElement('li'); li.textContent = f; list.appendChild(li); });
    colorsBox.innerHTML = '';
    colorsBox.hidden = model.colors.length < 2;
    model.colors.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.setProperty('--c', c.swatch);
      b.setAttribute('aria-label', c.name);
      b.addEventListener('click', () => showColor(model, i));
      colorsBox.appendChild(b);
    });
    img.removeAttribute('src');
    showColor(model, 0);
  }

  function open(btn) {
    const model = GP_MODELS[btn.dataset.model];
    if (!model) return;
    opener = btn;
    fill(model);
    dlg.showModal();
    document.body.classList.add('pd-open');
    const lenis = getLenis(); lenis && lenis.stop();
    if (!animated) return;
    // o produto "sai" do card e cresce até o painel (FLIP)
    const from = btn.querySelector('.md-media img').getBoundingClientRect();
    const to = img.getBoundingClientRect();
    gsap.fromTo(sheet, { opacity: 0, y: 40, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'power3.out' });
    if (to.width && from.width) {
      gsap.fromTo(img,
        { x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top + from.height / 2 - (to.top + to.height / 2), scale: from.width / to.width },
        { x: 0, y: 0, scale: 1, duration: 0.75, ease: 'expo.out' });
    }
    gsap.from(dlg.querySelectorAll('.pd-info > *'), { opacity: 0, y: 18, stagger: 0.04, duration: 0.45, delay: 0.15, ease: 'power2.out' });
  }

  function finishClose() { closing = false; dlg.close(); }
  function close() {
    if (closing || !dlg.open) return;
    if (!animated) return finishClose();
    closing = true;
    gsap.to(sheet, { opacity: 0, y: 30, scale: 0.97, duration: 0.3, ease: 'power2.in', onComplete: finishClose });
  }

  dlg.addEventListener('close', () => {
    document.body.classList.remove('pd-open');
    const lenis = getLenis(); lenis && lenis.start();
    if (animated) gsap.set([sheet, img], { clearProps: 'all' });
    opener && opener.focus();
  });
  // Esc: animação de saída em vez de fechar seco
  dlg.addEventListener('cancel', e => { if (animated) { e.preventDefault(); close(); } });
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });   // clique fora do painel
  $('.pd-close').addEventListener('click', close);
  $('.pd-cta').addEventListener('click', e => {
    e.preventDefault();
    dlg.close();
    const target = document.getElementById('contato');
    const lenis = getLenis();
    setTimeout(() => (lenis ? lenis.scrollTo(target, { duration: 1.4 }) : target.scrollIntoView()), 60);
  });
  document.querySelectorAll('.md-open').forEach(b => b.addEventListener('click', () => open(b)));
}

/* "Explore os detalhes" (abre uma opção por vez e troca a imagem) e "Cores".
   Funciona igual com ou sem animação; com movimento reduzido a troca é direta. */
function initExploreAndColors({ animated }) {
  function swapImage(img, src, alt, enter) {
    if (img.getAttribute('src') === src) return;
    if (!animated) { img.src = src; img.alt = alt; return; }
    gsap.to(img, { opacity: 0, y: -12, scale: 0.96, duration: 0.22, ease: 'power2.in', onComplete: () => {
      img.src = src; img.alt = alt;
      gsap.fromTo(img, enter, { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, duration: 0.6, ease: 'expo.out' });
    } });
  }

  // detalhes: acordeão
  const dtImg = document.querySelector('.dt-img');
  const btns = document.querySelectorAll('.dt-btn');
  btns.forEach(btn => btn.addEventListener('click', () => {
    btns.forEach(b => {
      const on = b === btn;
      b.setAttribute('aria-expanded', String(on));
      const panel = document.getElementById(b.getAttribute('aria-controls'));
      if (on && panel.hidden) {
        panel.hidden = false;
        if (animated) gsap.fromTo(panel, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out' });
      } else if (!on && !panel.hidden) {
        if (animated) gsap.to(panel, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: () => { panel.hidden = true; gsap.set(panel, { clearProps: 'all' }); } });
        else panel.hidden = true;
      }
    });
    swapImage(dtImg, btn.dataset.img, btn.dataset.alt, { opacity: 0, y: 24, scale: 1.04 });
  }));

  // cores: amostras
  const clImg = document.querySelector('.cl-img');
  const clName = document.querySelector('.cl-name');
  const glow = document.querySelector('.cl-glow');
  const sws = document.querySelectorAll('.cl-sw');
  sws.forEach(sw => sw.addEventListener('click', () => {
    sws.forEach(s => s.setAttribute('aria-pressed', String(s === sw)));
    const label = `${sw.dataset.model} ${sw.dataset.name.toLowerCase()}`;
    clName.textContent = label;
    glow.style.setProperty('--glow', sw.dataset.glow);
    swapImage(clImg, sw.dataset.img, `${sw.dataset.model} ${sw.dataset.name.toLowerCase()}`, { opacity: 0, x: 60, rotate: 8, scale: 0.92 });
  }));
}
