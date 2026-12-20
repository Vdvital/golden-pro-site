/* Golden Pro — animações ao rolar (GSAP + ScrollTrigger + Lenis).
   Dois modos:
   - animado: rolagem suave, seções fixas com animação, interações de mouse;
   - estático: usado com "movimento reduzido" no sistema ou se as bibliotecas
     não carregarem (sem internet). Todo o conteúdo fica visível, sem movimento. */
(() => {
  const root = document.documentElement;
  document.getElementById('year').textContent = new Date().getFullYear();

  const loader = document.getElementById('loader');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]estatico\b/.test(location.search);
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const animated = hasGsap && !reduce;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mobile = matchMedia('(max-width: 900px)').matches;
  if (!animated) root.classList.add('static-motion');

  /* ---------- contato: o botão só aparece com um número real configurado ---------- */
  const cta = document.getElementById('contato');
  const phone = (cta.dataset.whatsapp || '').replace(/\D/g, '');
  if (phone.length >= 10) {
    const btn = cta.querySelector('.cta-whatsapp');
    btn.href = 'https://wa.me/' + phone;
    btn.hidden = false;
  }

  /* ---------- troca de cor da Power Box II (clique ou rolagem) ---------- */
  const hero = document.querySelector('.hero');
  const colorName = document.querySelector('.color-name');
  const swatches = document.querySelectorAll('.sw');
  let currentColor = 'black';
  function setColor(c) {
    if (c === currentColor) return;
    currentColor = c;
    hero.classList.toggle('is-blue', c === 'blue');
    swatches.forEach(s => {
      const on = s.dataset.c === c;
      s.classList.toggle('is-on', on);
      s.setAttribute('aria-pressed', String(on));
    });
    colorName.textContent = c === 'blue' ? 'Azul' : 'Preta';
  }
  swatches.forEach(s => s.addEventListener('click', () => setColor(s.dataset.c)));

  /* ---------- MODO ESTÁTICO ---------- */
  if (!animated) {
    loader.remove();
    if (window.initProductDialog) initProductDialog({ animated: false, getLenis: () => null });
    if (window.initExploreAndColors) initExploreAndColors({ animated: false });
    return;
  }

  /* ---------- MODO ANIMADO ---------- */
  gsap.registerPlugin(ScrollTrigger);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);
  const k = mobile ? 0.7 : 1;                 // seções fixas mais curtas no celular
  const len = v => `+=${Math.round(v * k)}%`;

  // rolagem suave
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    if (/[?&]debug\b/.test(location.search)) window.lenis = lenis;   // só para testes
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis ? lenis.scrollTo(target, { duration: 1.6 }) : target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // nav com fundo depois do topo
  const nav = document.querySelector('.nav');
  ScrollTrigger.create({ start: 60, end: 'max', onToggle: s => nav.classList.toggle('scrolled', s.isActive) });

  // carregamento + entrada
  lenis && lenis.stop();
  const intro = gsap.timeline({ paused: true });
  intro
    .to('.loader-bar span', { width: '100%', duration: 0.8, ease: 'power2.inOut' })
    .to(loader, { yPercent: -100, duration: 0.8, ease: 'power4.inOut' }, '+=0.1')
    .set(loader, { display: 'none' })
    .from('.hero-title .line > span', { yPercent: 110, duration: 1.1, stagger: 0.09, ease: 'power4.out' }, '-=0.45')
    .from('.hero .eyebrow', { opacity: 0, y: 20, duration: 0.8 }, '<0.2')
    .from('.hero-stage', { y: 160, scale: 0.75, rotate: -14, opacity: 0, duration: 1.4, ease: 'expo.out' }, '<-0.2')
    .from('.hero-light', { opacity: 0, duration: 1.4, ease: 'power2.out' }, '<')
    .from('.nav, .hero-side, .scroll-hint', { opacity: 0, y: -10, duration: 0.8, stagger: 0.08 }, '<0.4')
    .add(() => lenis && lenis.start())
    // apresentação: a caixa gira e mostra as duas cores reais antes de parar na preta
    .to('#heroProduct', { rotate: -6, duration: 0.5, ease: 'power2.inOut' }, '-=0.6')
    .add(() => setColor('blue'), '<0.1')
    .to('#heroProduct', { rotate: 4, duration: 0.6, ease: 'power2.inOut' }, '+=0.35')
    .add(() => setColor('black'), '<0.15')
    .to('#heroProduct', { rotate: 0, duration: 0.6, ease: 'power3.out' });
  let introStarted = false;
  const startIntro = () => { if (!introStarted) { introStarted = true; intro.play(); } };
  if (document.readyState === 'complete') startIntro();
  else {
    addEventListener('load', startIntro);
    setTimeout(startIntro, 2500);             // não prende a pessoa numa conexão lenta
  }

  /* ---------- HERO ---------- */
  const stage = document.querySelector('.hero-stage');
  if (fine) {
    const rx = gsap.quickTo(stage, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(stage, 'rotationY', { duration: 0.8, ease: 'power3' });
    const mx = gsap.quickTo(stage, 'x', { duration: 0.8, ease: 'power3' });
    gsap.set(stage, { transformPerspective: 900 });
    hero.addEventListener('mousemove', e => {
      const px = e.clientX / innerWidth - 0.5, py = e.clientY / innerHeight - 0.5;
      ry(px * 16); rx(-py * 10); mx(px * 30);
    });
  }
  gsap.timeline({
    scrollTrigger: {
      trigger: hero, start: 'top top', end: len(160), pin: true, scrub: 1,
      onUpdate: s => { if (s.progress > 0.02) setColor(s.progress > 0.5 ? 'blue' : 'black'); },
    },
  })
    .to('.hero-copy', { y: -120, opacity: 0, ease: 'none', duration: 0.4 }, 0)
    .to('.scroll-hint', { opacity: 0, duration: 0.1 }, 0)
    .to('#heroProduct', { rotate: 8, scale: mobile ? 1.05 : 1.18, xPercent: mobile ? 0 : -22, ease: 'none', duration: 1 }, 0)
    .to('.hero-light', { xPercent: -14, opacity: 0.7, ease: 'none', duration: 1 }, 0)
    .to('#heroProduct', { rotate: -4, y: -30, ease: 'none', duration: 0.5 }, 1);

  /* ---------- RECURSOS: a caixa gira enquanto os textos passam ---------- */
  gsap.fromTo('.feat-product img', { rotate: -18, scale: 0.85 }, {
    rotate: 14, scale: 1.05, ease: 'none',
    scrollTrigger: { trigger: '.features', start: 'top bottom', end: 'bottom top', scrub: 1 },
  });
  gsap.utils.toArray('.feat').forEach(f => {
    gsap.fromTo(f, { opacity: 0.15, x: mobile ? 0 : 60, y: mobile ? 30 : 0 }, {
      opacity: 1, x: 0, y: 0, ease: 'power2.out',
      scrollTrigger: { trigger: f, start: 'top 85%', end: 'top 55%', scrub: 1 },
    });
  });

  /* ---------- TORRES: laranja -> verde ---------- */
  gsap.timeline({ scrollTrigger: { trigger: '.party-pin', start: 'top top', end: len(220), pin: true, scrub: 1 } })
    .from('.pp-orange', { yPercent: 40, rotate: 12, scale: 0.8, opacity: 0, duration: 0.6, ease: 'power2.out' }, 0)
    .from('.party-copy > *', { y: 40, opacity: 0, stagger: 0.05, duration: 0.4 }, 0)
    .to('.pp-orange', { rotate: 6, y: -20, duration: 0.5 }, 0.6)
    .to('.pp-orange', { xPercent: -80, rotate: -25, scale: 0.7, opacity: 0, duration: 0.6, ease: 'power2.in' }, 1.1)
    .fromTo('.pp-green', { xPercent: 80, rotate: 25, scale: 0.7, opacity: 0 },
      { xPercent: 0, rotate: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'power2.out' }, 1.4)
    .to('.party-glow', { background: 'radial-gradient(circle, rgba(190,240,40,.38), transparent 60%)', duration: 0.6 }, 1.2)
    .to('.pt-1, .ptx-1', { opacity: 0, y: -30, duration: 0.3 }, 1.2)
    .fromTo('.pt-2, .ptx-2', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3 }, 1.45)
    .to('.pp-green', { rotate: -5, y: -20, duration: 0.5 }, 2);

  /* ---------- POR DENTRO: a caixa abre em camadas e reencaixa ---------- */
  const ex = gsap.timeline({ scrollTrigger: { trigger: '.ex-pin', start: 'top top', end: len(280), pin: true, scrub: 1 } });
  ex.from('.ex-head', { y: 60, opacity: 0, duration: 0.3 }, 0)
    // fechada
    .fromTo('.ex-closed', { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' }, 0)
    .set('.ex-img', { opacity: 0, scale: 0.62 }, 0)
    // abre: a caixa fechada cresce e some enquanto as camadas se afastam
    .to('.ex-closed', { scale: 1.12, opacity: 0, filter: 'blur(6px)', duration: 0.35, ease: 'power2.in' }, 0.45)
    .to('.ex-img', { opacity: 1, scale: 1, duration: 0.55, ease: 'power3.out' }, 0.5);
  gsap.utils.toArray('.callout').forEach((c, i) => {
    const fromLeft = c.classList.contains('c1') || c.classList.contains('c2');
    ex.fromTo(c, { opacity: 0, x: mobile ? 0 : fromLeft ? -40 : 40 }, { opacity: 1, x: 0, duration: 0.2 }, 1 + i * 0.12);
  });
  // reencaixa: etiquetas saem, camadas se juntam e a caixa fechada volta
  ex.to('.callout', { opacity: 0, duration: 0.2 }, 2.1)
    .to('.ex-img', { scale: 0.62, opacity: 0, duration: 0.45, ease: 'power3.in' }, 2.2)
    .to('.ex-closed', { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.4, ease: 'power3.out' }, 2.45)
    .to('.ex-closed', { rotate: -3, duration: 0.3 }, 2.85);

  /* ---------- TRIPÉ ---------- */
  gsap.timeline({ scrollTrigger: { trigger: '.tri-pin', start: 'top top', end: len(140), pin: true, scrub: 1 } })
    .from('.tri-title span', { yPercent: 60, opacity: 0, stagger: 0.1, duration: 0.4 }, 0)
    .from('.tri-l', { yPercent: 100, rotate: -6, duration: 0.6, ease: 'power3.out' }, 0.1)
    .from('.tri-r', { yPercent: 100, rotate: 6, duration: 0.6, ease: 'power3.out' }, 0.3)
    .from('.tri-text', { opacity: 0, y: 30, duration: 0.3 }, 0.7)
    .to('.tri-title', { scale: 1.08, opacity: 0.4, duration: 0.6 }, 0.6);

  /* ---------- POWER BASS 17: beira-mar ---------- */
  gsap.timeline({ scrollTrigger: { trigger: '.bass', start: 'top top', end: len(130), pin: true, scrub: 1 } })
    .fromTo('.bass-img', { yPercent: 14, rotate: -4, scale: 0.9, opacity: 0 }, { yPercent: 0, rotate: 0, scale: 1, opacity: 1, duration: 1, ease: 'power2.out' }, 0)
    .fromTo('.bass-rings i', { scale: 0.55, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.18, duration: 0.8, ease: 'power2.out' }, 0.2)
    .fromTo('.bass-floor', { scaleX: 0.5, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1, ease: 'power2.out' }, 0)
    .fromTo('.bass-glow', { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 1 }, 0)
    .fromTo('.splash-copy > *', { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.5 }, 0.35)
    .to('.bass-img', { yPercent: -3, duration: 0.6 }, 1)
    .to('.bass-rings i', { scale: 1.08, opacity: 0.55, stagger: 0.1, duration: 0.6 }, 1);

  /* ---------- MODELOS: vitrine + painel de detalhes ---------- */
  if (window.initProductDialog) initProductDialog({ animated: true, getLenis: () => lenis });
  if (window.initExploreAndColors) initExploreAndColors({ animated: true });

  /* ---------- ENTREGA: o mapa do Brasil se desenha com a rolagem ---------- */
  const brShape = document.querySelector('.br-shape');
  const brLen = brShape.getTotalLength();
  gsap.set(brShape, { strokeDasharray: brLen, strokeDashoffset: brLen, fillOpacity: 0 });
  gsap.timeline({ scrollTrigger: { trigger: '.spread-pin', start: 'top top', end: len(160), pin: true, scrub: 1 } })
    .fromTo('.spread-text > *', { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.5 }, 0)
    .to(brShape, { strokeDashoffset: 0, duration: 1.1, ease: 'power1.inOut' }, 0.2)
    .to(brShape, { fillOpacity: 1, duration: 0.5 }, 1)
    .fromTo('.br-dot', { scale: 0, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, stagger: 0.04, duration: 0.3, ease: 'back.out(2)' }, 0.9)
    .fromTo('.br-label', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 }, 1.3)
    .to({}, { duration: 0.4 });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
