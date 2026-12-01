'use strict';

const data = window.RESUME_DATA || {};
const trackNames = { ai: 'AI 应用', embedded: '嵌入式', software: '软件与测试' };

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
  const filters = Array.from(document.querySelectorAll('[data-project-filter]'));
  for (const project of projects) {
    const row = element('article', 'project-row');
    row.dataset.track = Object.hasOwn(trackNames, project.track) ? project.track : '';
    const body = element('div', 'project-main');
    body.append(element('h3', '', project.title));
    if (project.summary) body.append(element('p', 'project-summary', project.summary));

    const evidence = element('ul', 'evidence-list');
    populateList(evidence, project.evidence);
    const tags = element('ul', 'tag-list');
    tags.setAttribute('aria-label', '项目技术');
    populateList(tags, project.tags);
    body.append(evidence, tags);
    const meta = element('div', 'project-meta');
    if (row.dataset.track) meta.append(element('span', 'track-caption', trackNames[row.dataset.track]));
    if (project.category) meta.append(element('p', 'case-category', project.category));
    row.append(meta, body);

    const link = element('a', 'text-link project-action', project.linkLabel || '项目详情');
    if (setLink(link, project.url)) {
      link.setAttribute('aria-label', `${link.textContent}：${project.title}`);
      row.append(link);
    }
    projectList.append(row);
  }

  if (projects.length) {
    const rows = Array.from(projectList.children);
    const toolbar = document.getElementById('work-toolbar');
    const output = document.getElementById('project-count');
    const available = new Set(rows.map((row) => row.dataset.track).filter(Boolean));
    filters.forEach((button) => {
      const filter = button.dataset.projectFilter;
      button.hidden = filter !== 'all' && !available.has(filter);
      button.addEventListener('click', () => {
        filters.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        let visible = 0;
        rows.forEach((row) => {
          row.hidden = filter !== 'all' && row.dataset.track !== filter;
          if (!row.hidden) visible += 1;
        });
        output.value = `${visible} 个项目`;
      });
    });
    output.value = `${rows.length} 个项目`;
    toolbar.hidden = available.size === 0;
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

function loadAwards(awards) {
  if (!Array.isArray(awards) || !awards.length) return;
  const list = document.getElementById('award-list');
  for (const award of awards) {
    if (typeof award !== 'string' || !award.trim()) continue;
    const item = element('li', 'award-item');
    const title = award.trim();
    if (title.endsWith('金奖')) {
      const mark = element('span', 'award-mark', '金奖');
      item.append(mark, element('strong', 'award-name', title.slice(0, -2).trim().replace(/[·／/—-]+$/, '').trim()));
    } else {
      item.append(element('strong', 'award-name', title));
    }
    list.append(item);
  }
  document.getElementById('awards').hidden = !list.childElementCount;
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
  const heroEducation = document.getElementById('hero-education');
  const current = education[0];
  if (current) {
    heroEducation.textContent = [current.school, current.degree, current.dates].filter(Boolean).join(' / ');
    heroEducation.hidden = !heroEducation.textContent;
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
  loadAwards(data.awards);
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

function drawWorkbench() {
  const canvas = document.getElementById('attention-field');
  const context = canvas.getContext('2d');
  if (!context) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.getElementById('attention-motion');
  const modes = Array.from(document.querySelectorAll('[data-plot]'));
  const panel = document.getElementById('graphic-panel');
  const label = document.getElementById('graphic-label');
  const caption = document.getElementById('hero-graphic-caption');
  const position = document.getElementById('plot-position');
  const positionLabel = document.getElementById('plot-position-label');
  const reading = document.getElementById('graphic-value');
  const xAxis = document.getElementById('plot-x');
  const yAxis = document.getElementById('plot-y');
  const palettes = ['#48385b', '#755ba5', '#a288db', '#c8b0f5', '#f1dfff'];
  const dimension = 29;
  const curve = Array.from({ length: 101 }, (_, i) => {
    const t = i / 100;
    return .25 + .48 * t + .08 * Math.sin(t * 10 - .65) + .045 * Math.sin(t * 31 + .6);
  });
  const threshold = .55;
  const viewOptions = {
    attention: {
      name: '注意力掩码', slider: '查询位置', x: '键位置', y: '查询位置',
      caption: '移动滑杆选择一个查询。高亮点是该查询可以访问的键位置。',
      min: 1, max: dimension, value: 16,
    },
    sensor: {
      name: '模拟传感器信号', slider: '采样进度', x: '采样进度', y: '信号强度',
      caption: '模拟采样曲线。移动滑杆，比较传感器读数与示意阈值。',
      min: 0, max: 100, value: 62,
    },
  };
  let view = 'attention';
  let width = 0;
  let height = 0;
  let frame = 0;
  let previousTime = 0;
  let visible = true;
  let playRequested = null;

  function playing() {
    return playRequested ?? !motion.matches;
  }

  function updateControl() {
    control.dataset.playing = String(playing());
    control.querySelector('span').textContent = playing() ? '暂停动效' : '播放动效';
  }

  function paintAttention(now) {
    const active = Number(position.value) - 1;
    const xStep = width / dimension;
    const yStep = height / dimension;
    const dotScale = Math.min(xStep, yStep);
    const layers = palettes.map(() => new Path2D());
    context.fillStyle = '#ff997e26';
    context.fillRect(0, (active + 0.09) * yStep, (active + 1) * xStep, yStep * 0.82);
    for (let row = 0; row < dimension; row += 1) {
      for (let key = 0; key < dimension; key += 1) {
        const gap = row - key;
        const pulse = (Math.sin(0.73 * key - 0.63 * row - now / 1400) + 1) / 2;
        const energy = gap >= 0 ? 0.19 + 0.42 * Math.exp(-gap / 4.8) + 0.2 * pulse + (row === active ? .39 : 0) : 0;
        const tone = Math.min(palettes.length - 1, Math.floor(energy * palettes.length));
        const x = (key + 0.5) * xStep;
        const y = (row + 0.5) * yStep;
        const radius = dotScale * (gap >= 0 ? Math.min(0.4, 0.1 + energy * 0.29) : 0.06);
        layers[tone].moveTo(x + radius, y);
        layers[tone].arc(x, y, radius, 0, Math.PI * 2);
      }
    }
    layers.forEach((path, i) => {
      context.fillStyle = palettes[i];
      context.fill(path);
    });
    const endX = (active + .5) * xStep;
    const endY = (active + .5) * yStep;
    context.beginPath();
    context.fillStyle = '#ff997e';
    context.arc(endX, endY, dotScale * .42, 0, Math.PI * 2);
    context.fill();
  }

  function paintSensor(now) {
    const inset = 11;
    const chartWidth = width - inset * 2;
    const x = (step) => inset + step / 100 * chartWidth;
    const y = (value) => height * (0.91 - 0.78 * value);
    const at = Number(position.value);
    const active = curve[at] >= threshold;

    context.beginPath();
    context.setLineDash([6, 5]);
    context.strokeStyle = '#ff997ebf';
    context.moveTo(0, y(threshold));
    context.lineTo(width, y(threshold));
    context.stroke();
    context.setLineDash([]);

    const series = new Path2D();
    series.moveTo(x(0), y(curve[0]));
    curve.forEach((value, i) => series.lineTo(x(i), y(value)));
    context.lineWidth = 2.2;
    context.strokeStyle = '#c2a9f7';
    context.stroke(series);
    series.lineTo(x(100), height);
    series.lineTo(x(0), height);
    series.closePath();
    const fill = context.createLinearGradient(0, height * .25, 0, height);
    fill.addColorStop(0, '#b897f749');
    fill.addColorStop(1, '#b897f702');
    context.fillStyle = fill;
    context.fill(series);
    const color = active ? '#ff997e' : '#ebd8ff';
    context.fillStyle = color;
    context.beginPath();
    context.arc(x(at), y(curve[at]), 4.5 + (Math.sin(now / 360) + 1) * .8, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = active ? '#ff997e2a' : '#c2a9f729';
    context.fillRect(x(at) - 1, 0, 2, height);
    context.lineWidth = 1;
  }

  function render(now) {
    frame = 0;
    if (now - previousTime > 33 || !now) {
      previousTime = now;
      context.clearRect(0, 0, width, height);
      if (view === 'attention') paintAttention(now);
      else paintSensor(now);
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

  function updatePosition() {
    const at = Number(position.value);
    if (view === 'attention') reading.value = `查询 ${at} / ${dimension}`;
    else reading.value = curve[at] >= threshold ? '达到阈值' : '低于阈值';
    position.setAttribute('aria-valuetext', view === 'attention' ? reading.value : `第 ${at} 个采样，${reading.value}`);
    refresh();
  }

  function setView(nextView) {
    viewOptions[view].value = Number(position.value);
    view = nextView;
    const config = viewOptions[view];
    panel.dataset.view = view;
    label.textContent = config.name;
    caption.textContent = config.caption;
    xAxis.textContent = config.x;
    yAxis.textContent = config.y;
    position.min = config.min;
    position.max = config.max;
    position.value = config.value;
    positionLabel.textContent = config.slider;
    modes.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.plot === view)));
    updatePosition();
  }

  modes.forEach((button) => button.addEventListener('click', () => setView(button.dataset.plot)));
  position.addEventListener('input', updatePosition);
  canvas.addEventListener('click', (event) => {
    if (!height || !width) return;
    position.value = view === 'attention'
      ? Math.min(dimension, Math.floor(event.offsetY / height * dimension) + 1)
      : Math.round(event.offsetX / width * 100);
    updatePosition();
  });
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
  updatePosition();
}

renderResume();
attachDemo();
drawWorkbench();
