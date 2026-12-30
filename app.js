const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const enterEasing = 'cubic-bezier(.23, 1, .32, 1)';
const canAnimate = () => !reducedMotion.matches && !document.body.classList.contains('motion-off');

function setupBrandLogos() {
  const technologies = new Map([
    ['MICROSOFT 365', 'm365.svg'],
    ['DATAVERSE', 'dataverse.svg'],
    ['POWER APPS', 'powerapps.svg'],
    ['COPILOT STUDIO', 'copilot.svg'],
  ]);
  function addLogo(container, file, className) {
    const logo = document.createElement('img');
    logo.src = 'media/' + file;
    logo.alt = '';
    logo.className = className;
    container.prepend(logo);
  }

  for (const node of document.querySelectorAll('.hero-art .node')) {
    const file = technologies.get(node.textContent.trim().toUpperCase());
    if (file) addLogo(node, file, 'technology-logo');
  }

  const employer = document.querySelector('#project-agl .case-header .eyebrow');
  if (employer?.textContent.toUpperCase().includes('ASCENS SERVICES')) {
    employer.classList.add('employer-caption');
    addLogo(employer, 'ascens-services.webp', 'employer-logo');
  }

  const social = new Map([
    ['github.com', 'github-icon.svg'],
    ['www.linkedin.com', 'linkedin-icon.svg'],
    ['linkedin.com', 'linkedin-icon.svg'],
  ]);
  for (const link of document.querySelectorAll('.contact-links a')) {
    const file = social.get(link.hostname);
    if (!file) continue;
    link.classList.add('social-link');
    addLogo(link, file, 'social-logo');
  }
}

function setupSectionMotion() {
  if (!canAnimate() || !('IntersectionObserver' in window)) return;
  if (CSS.supports('animation-timeline: view()')) return;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (!canAnimate() || target.contains(document.activeElement)) continue;
      target.animate(
        [{ opacity: .55, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 430, easing: enterEasing },
      );
    }
  }, { threshold: .1 });
  const sections = document.querySelectorAll('.section-heading, .project-card, .case-header, .case-story article, .case-architecture li, .lab-console, .timeline-item');
  for (const section of sections) {
    if (section.getBoundingClientRect().top > window.innerHeight) observer.observe(section);
  }
}

function setupProjects() {
  const search = document.querySelector('#projectSearch');
  if (!search) return;
  const cards = [...document.querySelectorAll('.project-card')];
  const filters = [...document.querySelectorAll('.filter')];
  const empty = document.querySelector('#emptyState');
  const tools = document.querySelector('.work-tools');
  const status = document.createElement('p');
  status.className = 'project-results';
  status.setAttribute('role', 'status');
  tools.after(status);
  let category = 'all';
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

  function update() {
    const query = normalize(search.value.trim());
    for (const card of cards) {
      const categoryMatches = category === 'all' || card.dataset.category === category;
      card.hidden = !categoryMatches || !normalize((card.dataset.search || '') + ' ' + card.textContent).includes(query);
    }
    const count = cards.filter(card => !card.hidden).length;
    empty.hidden = count !== 0;
    const isFiltered = category !== 'all' || query !== '';
    status.hidden = !isFiltered;
    status.textContent = isFiltered ? `${count} projet${count === 1 ? '' : 's'}` : '';
  }

  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    button.addEventListener('click', () => {
      category = button.dataset.filter;
      for (const item of filters) {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      }
      update();
    });
  }
  search.addEventListener('input', update);
  update();

  const dialog = document.querySelector('#caseDialog');
  for (const card of cards) {
    const visual = card.querySelector('.project-visual');
    const meta = card.querySelector('.project-meta');
    if (visual && meta) visual.before(meta);
  }
  for (const link of document.querySelectorAll('.project-visual[data-notes]')) {
    if (!link.dataset.notes.trim() || !link.hash || document.getElementById(link.hash.slice(1))) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      event.preventDefault();
      const meta = link.closest('.project-card').querySelector('.project-meta');
      document.querySelector('#caseContext').textContent = meta.querySelector('.eyebrow').textContent;
      document.querySelector('#caseTitle').textContent = meta.querySelector('h3').textContent;
      document.querySelector('#caseSummary').textContent = meta.querySelector('p:not(.eyebrow)').textContent;
      const notes = link.dataset.notes.split('\n').filter(line => line.trim()).map(line => {
        const [label, ...detail] = line.split('|');
        const group = document.createElement('div');
        const term = document.createElement('dt');
        const body = document.createElement('dd');
        term.textContent = label.trim();
        body.textContent = detail.join('|').trim();
        group.append(term, body);
        return group;
      });
      document.querySelector('#caseNotes').replaceChildren(...notes);
      dialog.showModal();
    });
  }
}

function compactExpertise() {
  const labels = document.querySelectorAll('.ticker-track > span');
  const seen = new Set();
  for (const label of labels) {
    const name = label.textContent.trim().toLocaleLowerCase('fr');
    if (seen.has(name)) label.remove();
    else seen.add(name);
  }
}

function setupTheme() {
  const button = document.querySelector('#themeToggle');
  const key = 'portfolio-next-theme';
  function apply(theme) {
    document.body.classList.toggle('dark', theme === 'dark');
    button.setAttribute('aria-pressed', String(theme === 'dark'));
  }
  try { apply(localStorage.getItem(key) || document.body.dataset.theme); } catch {}
  button.addEventListener('click', () => {
    const theme = document.body.classList.contains('dark') ? 'light' : 'dark';
    apply(theme);
    try { localStorage.setItem(key, theme); } catch {}
  });
}

function setupMenu() {
  const button = document.querySelector('#menuToggle');
  const nav = document.querySelector('#mobileNav');
  function toggle(open) {
    button.setAttribute('aria-expanded', String(open));
    nav.hidden = !open;
  }
  button.addEventListener('click', () => toggle(nav.hidden));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !nav.hidden) {
      toggle(false);
      button.focus();
    }
  });
  matchMedia('(max-width: 760px)').addEventListener('change', event => {
    if (!event.matches) toggle(false);
  });
}

function setupContact() {
  const form = document.querySelector('#contactForm');
  if (!form) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const subject = encodeURIComponent(form.dataset.subject + ' — ' + data.get('name'));
    const body = encodeURIComponent([form.dataset.greeting, '', data.get('message'), '', data.get('name'), data.get('email')].join('\n'));
    document.querySelector('#formNote').textContent = form.dataset.feedback;
    location.href = 'mailto:' + form.dataset.to + '?subject=' + subject + '&body=' + body;
  });
}

function setupAssistantPreview() {
  const widget = document.querySelector('#faycal-ai');
  if (!widget) return;
  const launcher = widget.querySelector('summary');
  const close = widget.querySelector('.ai-close');
  const closePanel = (returnFocus = false) => {
    widget.open = false;
    if (returnFocus) launcher.focus();
  };
  close.hidden = false;
  close.addEventListener('click', () => closePanel(true));
  widget.querySelector('.ai-panel a')?.addEventListener('click', () => closePanel());
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !widget.open || document.querySelector('dialog[open]')) return;
    closePanel(widget.contains(document.activeElement));
  });
  document.addEventListener('click', event => {
    if (widget.open && !widget.contains(event.target)) closePanel();
  });
}

function setupLab() {
  const buttons = [...document.querySelectorAll('[data-stage]')];
  if (!buttons.length) return;
  const previous = document.querySelector('#stage-previous');
  const next = document.querySelector('#stage-next');
  const progress = document.querySelector('#stage-progress');
  const record = document.querySelector('.lab-record');
  const meter = document.createElement('div');
  const fill = document.createElement('span');
  meter.className = 'lab-meter';
  meter.setAttribute('aria-hidden', 'true');
  meter.append(fill);
  record.before(meter);
  const nextLabel = next.textContent.trim();
  let current = 0;
  let stageAnimation;

  function show(index) {
    const direction = Math.sign(index - current);
    current = index;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    const stage = buttons[index].dataset;
    progress.textContent = progress.dataset.progress.replaceAll('{current}', index + 1).replaceAll('{total}', buttons.length);
    for (const key of ['tool', 'title', 'detail', 'status']) document.getElementById('stage-' + key).textContent = stage[key];
    previous.disabled = index === 0;
    next.textContent = index === buttons.length - 1 ? next.dataset.restart : nextLabel;
    fill.style.transform = 'scaleX(' + (index + 1) / buttons.length + ')';
    stageAnimation?.cancel();
    if (direction && canAnimate()) {
      stageAnimation = record.animate(
        [{ opacity: .48, transform: 'translateX(' + direction * 12 + 'px)' }, { opacity: 1, transform: 'translateX(0)' }],
        { duration: 260, easing: enterEasing },
      );
    }
  }

  reducedMotion.addEventListener('change', event => {
    if (event.matches) stageAnimation?.cancel();
  });
  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  previous.addEventListener('click', () => {
    show(current - 1);
    if (previous.disabled) next.focus();
  });
  next.addEventListener('click', () => show((current + 1) % buttons.length));
  show(0);
}

setupProjects();
setupTheme();
setupMenu();
setupContact();
setupAssistantPreview();
setupLab();
setupBrandLogos();
compactExpertise();
setupSectionMotion();
document.querySelector('#year').textContent = new Date().getFullYear();
