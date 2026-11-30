'use strict';

const data = window.RESUME_DATA || {};

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function setLink(link, value) {
  const valid = typeof value === 'string' && /^(https:\/\/|\.\/)/.test(value);
  if (valid) {
    link.href = value;
    link.hidden = false;
  }
  return valid;
}

function populateList(list, entries = []) {
  list.replaceChildren(...entries.map((entry) => element('li', '', entry)));
  list.hidden = entries.length === 0;
}

function loadFeatured(featured) {
  document.querySelectorAll('[data-featured]').forEach((node) => {
    const key = node.dataset.featured;
    if (node instanceof HTMLAnchorElement) {
      setLink(node, featured[key]);
    } else {
      node.hidden = !featured[key];
      node.textContent = featured[key] || '';
    }
  });

  populateList(document.getElementById('featured-evidence'), featured.evidence);
  populateList(document.getElementById('featured-tags'), featured.tags);

  if (featured.results?.length) {
    const results = document.getElementById('result-list');
    for (const result of featured.results) {
      const group = element('div');
      const description = element('dd');
      description.append(element('span', 'result-value', result.value));
      if (result.detail) description.append(element('span', 'result-detail', result.detail));
      group.append(element('dt', '', result.label), description);
      results.append(group);
    }
    document.getElementById('result-block').hidden = false;
  }
  document.getElementById('featured').hidden = false;
}

function loadProjects(projects, writing) {
  const projectList = document.getElementById('project-list');
  for (const project of projects) {
    const row = element('article', 'project-row');
    const body = element('div', 'project-main');
    body.append(element('h3', '', project.title));
    if (project.summary) body.append(element('p', 'project-summary', project.summary));

    const evidence = element('ul', 'evidence-list');
    populateList(evidence, project.evidence);
    const tags = element('ul', 'tag-list');
    tags.setAttribute('aria-label', '项目技术');
    populateList(tags, project.tags);
    body.append(evidence, tags);
    row.append(element('p', 'case-category', project.category), body);

    const link = element('a', 'text-link project-action', project.linkLabel || '项目详情');
    if (setLink(link, project.url)) {
      link.setAttribute('aria-label', `${link.textContent}：${project.title}`);
      row.append(link);
    }
    projectList.append(row);
  }

  if (writing.length) {
    const list = document.getElementById('writing-list');
    for (const article of writing) {
      const item = element('li');
      const link = element('a', 'text-link', article.title);
      item.append(setLink(link, article.url) ? link : element('strong', '', article.title));
      if (article.summary) item.append(element('p', '', article.summary));
      list.append(item);
    }
    document.getElementById('writing').hidden = false;
  }
  document.getElementById('work').hidden = projects.length === 0 && writing.length === 0;
}

function loadProfile(education, skills) {
  const educationList = document.getElementById('education-list');
  for (const entry of education) {
    const row = element('article', 'profile-entry');
    row.append(element('h4', '', entry.school));
    const subtitle = [entry.degree, entry.dates].filter(Boolean).join(' · ');
    if (subtitle) row.append(element('p', '', subtitle));
    if (Array.isArray(entry.details)) {
      for (const item of entry.details) row.append(element('p', '', item));
    } else if (entry.details) {
      row.append(element('p', '', entry.details));
    }
    educationList.append(row);
  }

  const skillsList = document.getElementById('skills-list');
  for (const skill of skills) {
    const row = element('div', 'profile-entry');
    row.append(element('dt', '', skill.label), element('dd', '', skill.items.join('、')));
    skillsList.append(row);
  }

  document.getElementById('education-block').hidden = education.length === 0;
  document.getElementById('skills-block').hidden = skills.length === 0;
  document.getElementById('profile').hidden = education.length === 0 && skills.length === 0;
}

function renderResume() {
  document.querySelectorAll('[data-field]').forEach((node) => {
    const value = data[node.dataset.field];
    if (value) node.textContent = value;
    node.hidden = !node.textContent.trim();
  });
  document.querySelectorAll('[data-href]').forEach((node) => setLink(node, data[node.dataset.href]));
  if (data.name && data.role) document.title = `${data.name} · ${data.role}`;

  if (typeof data.contactEmail === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail)) {
    const contact = document.getElementById('contact-email');
    contact.href = `mailto:${data.contactEmail}`;
    contact.textContent = data.contactEmail;
    contact.hidden = false;
  }

  if (data.featured?.title) loadFeatured(data.featured);
  loadProjects(data.projects || [], data.writing || []);
  loadProfile(data.education || [], data.skills || []);
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const target = document.querySelector(link.hash);
    link.hidden = target.hidden;
  });
}

function attachDemo() {
  const stageButtons = Array.from(document.querySelectorAll('[data-stage]'));
  const slider = document.getElementById('demo-slider');
  const input = document.getElementById('generation-step');
  const display = document.getElementById('step-display');
  const grid = document.getElementById('token-grid');
  const explanation = document.getElementById('demo-explanation');
  const promptTokens = 4;
  const decodeSteps = Number(input.max);
  let stage = 'prefill';

  for (let i = 0; i < promptTokens + decodeSteps; i += 1) {
    grid.append(element('span', 'token', String(i + 1)));
  }

  function update() {
    const decode = stage === 'decode';
    const step = Number(input.value);
    const newIndex = promptTokens + step - 1;
    slider.hidden = !decode;
    display.value = `${step} / ${decodeSteps}`;
    stageButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.stage === stage)));

    Array.from(grid.children).forEach((token, index) => {
      if (!decode) {
        token.className = index < promptTokens ? 'token token-origin' : 'token';
      } else if (index === newIndex) {
        token.className = 'token token-new';
      } else {
        token.className = index < newIndex ? 'token token-reuse' : 'token';
      }
    });

    explanation.textContent = decode
      ? `第 ${step} 步复用 ${newIndex} 个位置的 K/V。只为新输入的位置 ${newIndex + 1} 计算 Q/K/V，再将新 K/V 追加到缓存。`
      : `一次处理提示序列中的 ${promptTokens} 个 token，按因果掩码计算注意力，并保存各位置的 K/V。最后一个位置的输出用于预测第一个续写 token。`;
  }

  stageButtons.forEach((button) => button.addEventListener('click', () => {
    stage = button.dataset.stage;
    update();
  }));
  input.addEventListener('input', update);
  update();
}

function drawAttention() {
  const canvas = document.getElementById('attention-field');
  const context = canvas.getContext('2d');
  if (!context) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.getElementById('attention-motion');
  const palettes = ['#424b45', '#7e8d80', '#ccbd9f', '#f29876', '#ffd1a1'];
  const dimension = 29;
  let width = 0;
  let height = 0;
  let frame = 0;
  let previousTime = 0;
  let visible = true;
  let pointerRow = -1;
  let playRequested = null;

  function playing() {
    return playRequested ?? !motion.matches;
  }

  function updateControl() {
    control.dataset.playing = String(playing());
    control.querySelector('span').textContent = playing() ? '暂停动效' : '播放动效';
  }

  function render(now) {
    frame = 0;
    if (now - previousTime > 30 || !now) {
      previousTime = now;
      const active = pointerRow >= 0 ? pointerRow : Math.floor(15 + 8 * Math.sin(now / 3000));
      const xStep = width / dimension;
      const yStep = height / dimension;
      const dotScale = Math.min(xStep, yStep);
      context.clearRect(0, 0, width, height);

      context.fillStyle = '#ff9b7026';
      context.fillRect(0, (active + 0.12) * yStep, (active + 1) * xStep, yStep * 0.76);

      for (let tone = 0; tone < palettes.length; tone += 1) {
        context.beginPath();
        context.fillStyle = palettes[tone];

        for (let row = 0; row < dimension; row += 1) {
          for (let key = 0; key < dimension; key += 1) {
            const gap = row - key;
            const unmasked = gap >= 0;
            const phase = 0.73 * key - 0.63 * row - now / 1850;
            const signal = (Math.sin(phase) + 1) / 2;
            const diagonal = Math.exp(-gap / 4.8);
            const rowFocus = row === active ? 0.31 : 0;
            const energy = unmasked ? 0.12 + 0.46 * diagonal + 0.25 * signal + rowFocus : 0;
            const level = Math.min(palettes.length - 1, Math.floor(energy * palettes.length));
            if (level !== tone) continue;

            const x = (key + 0.5) * xStep;
            const y = (row + 0.5) * yStep;
            const radius = dotScale * (unmasked ? Math.min(0.38, 0.095 + energy * 0.29) : 0.065);
            context.moveTo(x + radius, y);
            context.arc(x, y, radius, 0, Math.PI * 2);
          }
        }
        context.fill();
      }
    }

    if (visible && !document.hidden && playing()) frame = window.requestAnimationFrame(render);
  }

  function refresh() {
    if (frame) window.cancelAnimationFrame(frame);
    if (visible && !document.hidden) render(0);
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    context.setTransform(density, 0, 0, density, 0, 0);
    refresh();
  }

  canvas.addEventListener('pointermove', (event) => {
    if (!height || !playing()) return;
    pointerRow = Math.max(0, Math.min(dimension - 1, Math.floor(event.offsetY / height * dimension)));
  });
  canvas.addEventListener('pointerleave', () => { pointerRow = -1; });
  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(canvas);
  }
  control.hidden = false;
  updateControl();
  control.addEventListener('click', () => {
    playRequested = !playing();
    pointerRow = -1;
    updateControl();
    refresh();
  });
  motion.addEventListener('change', () => {
    playRequested = null;
    updateControl();
    refresh();
  });
  document.addEventListener('visibilitychange', refresh);
  resize();
}

renderResume();
attachDemo();
drawAttention();
