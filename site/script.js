const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');
const formMode = "whatsapp_capture";
const whatsappBaseUrl = "https://wa.me/59894111222";
const contactEmail = "";
const enableThreeScene = false;

if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    siteNav.classList.toggle('open');
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navToggle.setAttribute('aria-expanded', 'false');
      siteNav.classList.remove('open');
    });
  });
}

const form = document.querySelector('.contact-form');
const statusNode = document.getElementById('form-status');

function buildLeadMessage() {
  const data = new FormData(form);
  const nombre = String(data.get('nombre') || '').trim();
  const contacto = String(data.get('contacto') || '').trim();
  const detalle = String(data.get('detalle') || '').trim();
  const mensaje = String(data.get('mensaje') || '').trim();
  const blocks = [
    nombre ? `Nombre: ${nombre}` : '',
    contacto ? `Contacto: ${contacto}` : '',
    detalle ? `Detalle: ${detalle}` : '',
    mensaje ? `Mensaje: ${mensaje}` : ''
  ].filter(Boolean);
  return blocks.join('\n');
}

if (form && formMode !== 'formspree') {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (formMode === 'whatsapp_capture' && whatsappBaseUrl) {
      const url = `${whatsappBaseUrl}?text=${encodeURIComponent(buildLeadMessage())}`;
      if (statusNode) {
        statusNode.hidden = false;
        statusNode.textContent = 'Abriendo WhatsApp para enviar tu consulta.';
      }
      window.open(url, '_blank', 'noopener');
      return;
    }

    if (formMode === 'mailto_capture' && contactEmail) {
      const subject = encodeURIComponent('Consulta desde la web');
      const body = encodeURIComponent(buildLeadMessage());
      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
      return;
    }

    if (statusNode) {
      statusNode.hidden = false;
      statusNode.textContent = 'Falta configurar un canal de contacto real en esta instalacion.';
    }
  });
}

function initThreeScene() {
  if (!enableThreeScene) {
    return;
  }

  const sceneRoot = document.getElementById('three-scene');
  if (!sceneRoot || typeof THREE === 'undefined') {
    return;
  }

  const width = Math.max(sceneRoot.clientWidth || 0, 320);
  const height = Math.max(sceneRoot.clientHeight || 0, 320);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07111d);

  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
  camera.position.set(0, 4.2, 11);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  sceneRoot.innerHTML = '';
  sceneRoot.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 1.1);
  scene.add(ambient);

  const sunLight = new THREE.PointLight(0xffd27a, 2.6, 60);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 48, 48),
    new THREE.MeshStandardMaterial({
      color: 0xffc857,
      emissive: 0xff9f1c,
      emissiveIntensity: 1.1,
      roughness: 0.38,
      metalness: 0.08
    })
  );
  scene.add(sun);

  const starsGeometry = new THREE.BufferGeometry();
  const starVertices = [];
  for (let index = 0; index < 900; index += 1) {
    starVertices.push((Math.random() - 0.5) * 80, (Math.random() - 0.5) * 80, (Math.random() - 0.5) * 80);
  }
  starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
  const stars = new THREE.Points(
    starsGeometry,
    new THREE.PointsMaterial({ color: 0xf5fbff, size: 0.09, transparent: true, opacity: 0.82 })
  );
  scene.add(stars);

  const orbitDefinitions = [
    { radius: 2.3, size: 0.24, color: 0x8ecae6, speed: 0.9 },
    { radius: 3.3, size: 0.34, color: 0xf4a261, speed: 0.66 },
    { radius: 4.5, size: 0.38, color: 0x2a9d8f, speed: 0.52 },
    { radius: 5.8, size: 0.3, color: 0xe76f51, speed: 0.4 }
  ];

  const planets = orbitDefinitions.map((definition) => {
    const orbit = new THREE.Group();
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(definition.size, 32, 32),
      new THREE.MeshStandardMaterial({
        color: definition.color,
        roughness: 0.7,
        metalness: 0.04
      })
    );
    planet.position.x = definition.radius;
    orbit.add(planet);
    scene.add(orbit);
    return { orbit, planet, speed: definition.speed };
  });

  function resizeScene() {
    const nextWidth = Math.max(sceneRoot.clientWidth || 0, 320);
    const nextHeight = Math.max(sceneRoot.clientHeight || 0, 320);
    camera.aspect = nextWidth / nextHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(nextWidth, nextHeight);
  }

  function onPointerMove(event) {
    const rect = sceneRoot.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }
    const pointerX = ((event.clientX - rect.left) / rect.width) - 0.5;
    const pointerY = ((event.clientY - rect.top) / rect.height) - 0.5;
    camera.position.x = pointerX * 1.4;
    camera.position.y = 4.2 - (pointerY * 1.2);
    camera.lookAt(0, 0, 0);
  }

  window.addEventListener('resize', resizeScene);
  sceneRoot.addEventListener('pointermove', onPointerMove);
  resizeScene();

  let lastFrame = performance.now();
  function tick(now) {
    const delta = (now - lastFrame) / 1000;
    lastFrame = now;

    sun.rotation.y += delta * 0.18;
    stars.rotation.y += delta * 0.02;
    planets.forEach(({ orbit, planet, speed }) => {
      orbit.rotation.y += delta * speed;
      planet.rotation.y += delta * 1.1;
    });

    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
  }

  window.requestAnimationFrame(tick);
}

document.addEventListener('DOMContentLoaded', () => {
  initThreeScene();

  if (typeof gsap === 'undefined') {
    return;
  }

  gsap.fromTo('.eyebrow', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' });
  gsap.fromTo('h1', { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.12, ease: 'power2.out' });
  gsap.fromTo('.hero-subtitle', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, delay: 0.28, ease: 'power2.out' });
  gsap.fromTo('.hero-actions', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.55, delay: 0.42, ease: 'power2.out' });
  gsap.fromTo('.metric-strip li', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, delay: 0.52, stagger: 0.08, ease: 'power2.out' });
  gsap.fromTo('.hero-visual', { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.95, delay: 0.22, ease: 'power2.out' });

  if (typeof ScrollTrigger === 'undefined') {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray('.section-head, .info-card, .step-card, .quote-card, .gallery-card, .benefit-item, .faq-item, .contact-form, .local-runtime-card').forEach((element) => {
    gsap.fromTo(element, { opacity: 0, y: 24 }, {
      opacity: 1,
      y: 0,
      duration: 0.58,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 88%',
        once: true
      }
    });
  });
});
