import {
  cards, eventModes, EXAMPLE_PERIOD, fieldList, fields, fieldUnit, fieldValue, FORMATS, hasValue,
  MONTHS, newEdition, parseValue, periodLabel, summaryFor, textFields, timeUnits, validPeriod,
} from './data.js';
import { artReady, drawArtwork } from './art.js';
import { makeZip } from './zip.js';

const icons = {
  brand: '<path d="M4 19v-5m8 5V9m8 10V4" stroke-width="2.6"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.3 2.3 4.7-4.7"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronLeft: '<path d="m15 6-6 6 6 6"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.4"/><path d="m3 17 5-5 4 4 3-4 6 6"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9m-9 4h4"/>',
  cover: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7 15h10M7 17.5h6M7 7h10"/>',
  shield: '<path d="M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Z"/><path d="m9 12 2 2 4-4"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="10" r="1.4"/><path d="M5.8 15c.6-1 1.3-1.4 2.2-1.4s1.7.4 2.2 1.4M13 10h4m-4 4h4"/>',
  headphones: '<path d="M4 13v-2a8 8 0 0 1 16 0v2m0 2v2c0 2-2 3-4 3h-3"/><rect x="3" y="12" width="4" height="6" rx="1.5"/><rect x="17" y="12" width="4" height="6" rx="1.5"/>',
  scale: '<path d="M12 3v17M7 20h10M5 7h14M5 7l-3 6h6L5 7Zm14 0-3 6h6l-3-6Z"/>',
  education: '<path d="m2 10 10-5 10 5-10 5-10-5Zm4 2v5c3 3 9 3 12 0v-5m4-2v6"/>',
  quote: '<path d="M10 8c-3 0-5 2-5 5v3h5v-5H7m13-3c-3 0-5 2-5 5v3h5v-5h-3"/>',
  text: '<path d="M4 5h16M4 10h16M4 15h16M4 20h11"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.1"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 4H6a2 2 0 0 0-2 2v10"/>',
  feed: '<rect x="5" y="3" width="14" height="18" rx="2"/>',
  story: '<rect x="7" y="2.5" width="10" height="19" rx="2"/>',
  wide: '<rect x="3" y="6" width="18" height="12" rx="2"/>',
};

const byId = id => document.getElementById(id);
function putIcon(element, name) {
  element.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
}

function icon(name, className = '') {
  const el = document.createElement('span');
  el.dataset.icon = name;
  el.className = className;
  el.setAttribute('aria-hidden', 'true');
  putIcon(el, name);
  return el;
}

function element(tag, className = '', text = '') {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

const storagePrefix = 'cromg-numeros:v1:edicao:';
const selectionKey = 'cromg-numeros:v1:periodo';
const editions = new Map([[EXAMPLE_PERIOD, newEdition(EXAMPLE_PERIOD, true)]]);
let activePeriod = EXAMPLE_PERIOD;
let canSave = true;

function readEdition(raw, period) {
  if (!raw) return null;
  try {
    const record = JSON.parse(raw);
    if (!record || typeof record !== 'object') return null;
    return { ...newEdition(period, period === EXAMPLE_PERIOD), ...record,
      values: { ...record.values }, units: { ...record.units } };
  } catch {
    return null;
  }
}

try {
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(storagePrefix)) continue;
    const period = key.slice(storagePrefix.length);
    if (!validPeriod(period)) continue;
    const edition = readEdition(localStorage.getItem(key), period);
    if (edition) editions.set(period, edition);
  }
  const stored = localStorage.getItem(selectionKey);
  if (editions.has(stored)) activePeriod = stored;
} catch {
  canSave = false;
}

let activeIndex = 0;
let format = FORMATS[0];
let openSection = 'capa';
let prepared = false;
let exporting = false;
let noticeTimer;

const editionSelect = byId('edition-select');
const sections = byId('section-list');
const formatGroup = byId('format-group');
const thumbnails = byId('thumbnails');
const art = byId('art');
const stage = byId('stage');
const artFrame = byId('art-frame');
const downloadButton = byId('download-button');
const downloadOptions = byId('download-options');
const dialog = byId('new-dialog');
const newMonth = byId('new-month');
const newYear = byId('new-year');
const elementBySection = new Map();
const indexByField = new Map();
const thumbButtons = [];
const formatButtons = [];

const currentEdition = () => editions.get(activePeriod);

function renderSaveState() {
  const status = byId('save-state');
  const label = byId('save-message');
  const message = canSave ? 'Edições salvas neste navegador' : 'Salvamento local indisponível';
  if (label.textContent !== message) label.textContent = message;
  status.classList.toggle('unsaved', !canSave);
  status.title = canSave ? 'O histórico fica disponível neste navegador' :
    'Os dados desta sessão estão disponíveis até fechar a página';
  putIcon(status.querySelector('[data-icon]'), canSave ? 'checkCircle' : 'info');
}

function keepSelection() {
  if (!canSave) return;
  try {
    localStorage.setItem(selectionKey, activePeriod);
  } catch {
    canSave = false;
    renderSaveState();
  }
}

function persist(edition) {
  editions.set(activePeriod, edition);
  if (!canSave) return;
  try {
    localStorage.setItem(storagePrefix + activePeriod, JSON.stringify(edition));
  } catch {
    canSave = false;
    renderSaveState();
  }
}

function latestEdition() {
  if (canSave) {
    try {
      const saved = readEdition(localStorage.getItem(storagePrefix + activePeriod), activePeriod);
      if (saved) return saved;
    } catch {
      canSave = false;
      renderSaveState();
    }
  }
  return currentEdition();
}

function renderEditionChoices() {
  editionSelect.replaceChildren(...[...editions.keys()].sort().reverse().map(period =>
    new Option(periodLabel(period), period, false, period === activePeriod)));
}

function optionInput(id, values, blankLabel) {
  const select = element('select');
  select.id = id;
  for (const value of values) select.add(new Option(value || blankLabel, value));
  return select;
}

function numericField(field) {
  const item = element('div', 'field');
  const input = element('input');
  input.id = 'field-' + field.key;
  input.type = 'text';
  input.autocomplete = 'off';
  input.inputMode = field.type === 'count' ? 'numeric' : 'decimal';
  input.maxLength = 21;
  input.placeholder = '—';
  input.dataset.field = field.key;

  const label = element('label', '', field.label);
  label.htmlFor = input.id;
  item.append(label);

  if (field.type === 'time') {
    const both = element('div', 'with-unit');
    const unit = optionInput('unit-' + field.key, Object.keys(timeUnits));
    unit.setAttribute('aria-label', 'Unidade de tempo — ' + field.label);
    unit.dataset.unit = field.key;
    both.append(input, unit);
    item.append(both);
  } else if (field.type === 'percent') {
    const wrap = element('div', 'with-percent');
    const suffix = element('span', '', '%');
    suffix.setAttribute('aria-hidden', 'true');
    wrap.append(input, suffix);
    item.append(wrap);
  } else {
    item.append(input);
  }
  const error = element('p', 'field-error');
  error.id = 'error-' + field.key;
  error.hidden = true;
  input.setAttribute('aria-describedby', error.id);
  item.append(error);
  return item;
}

function textField(field) {
  const item = element('div', 'field');
  const input = element(field.rows === 1 ? 'input' : 'textarea');
  input.id = 'field-' + field.key;
  input.dataset.field = field.key;
  input.maxLength = field.maxLength;
  if (input.tagName === 'TEXTAREA') input.rows = field.rows;
  const label = element('label', '', field.label);
  label.htmlFor = input.id;
  item.append(label, input);
  return item;
}

function modeField(name) {
  const item = element('div', 'field');
  const select = optionInput('field-' + name, eventModes, 'Sem modalidade');
  select.dataset.field = name;
  const label = element('label', '', 'Modalidade');
  label.htmlFor = select.id;
  item.append(label, select);
  return item;
}

function buildSections() {
  const categories = [...cards, { id: 'legenda', name: 'Legenda da publicação', icon: 'text' }];
  categories.forEach((category, index) => {
    const wrapper = element('section', 'editor-section');
    const toggle = element('button', 'section-toggle');
    const body = element('div', 'section-body');
    body.id = 'section-' + category.id;
    toggle.type = 'button';
    toggle.setAttribute('aria-controls', body.id);
    toggle.append(icon(category.icon, 'section-icon'), element('span', '', category.name), icon('chevronDown', 'section-chevron'));
    toggle.addEventListener('click', () => {
      if (openSection === category.id) {
        selectSection(null);
      } else if (index < cards.length) {
        selectCard(index);
      } else {
        selectSection(category.id);
      }
    });
    if (category.groups) {
      for (const group of category.groups) {
        if (group.label) body.append(element('h3', 'subgroup-label', group.label));
        if (group.mode) body.append(modeField(group.mode));
        for (const field of group.fields) {
          indexByField.set(field.key, index);
          body.append(numericField(field));
        }
        if (group.mode) indexByField.set(group.mode, index);
      }
    } else {
      const content = { capa: textFields.cover, encerramento: textFields.closing, legenda: textFields.caption };
      for (const field of content[category.id]) {
        indexByField.set(field.key, index);
        body.append(textField(field));
      }
    }
    if (category.id === 'legenda') {
      const copy = element('button', 'button button-outline copy-button');
      copy.type = 'button';
      copy.append(icon('copy'), document.createTextNode('Copiar legenda'));
      copy.addEventListener('click', copyCaption);
      body.append(copy);
    }
    wrapper.append(toggle, body);
    sections.append(wrapper);
    elementBySection.set(category.id, { wrapper, toggle, body });
  });
}

function selectSection(id) {
  openSection = id;
  for (const [name, { wrapper, toggle, body }] of elementBySection) {
    const expanded = name === id;
    wrapper.classList.toggle('active', expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
    body.hidden = !expanded;
  }
}

function markError(input, field) {
  const error = byId('error-' + field.key);
  const invalid = Number.isNaN(parseValue(input.value, field.type));
  input.setAttribute('aria-invalid', String(invalid));
  error.hidden = !invalid;
  if (invalid) {
    error.textContent = field.type === 'count' ? 'Use um número inteiro, como 3509 ou 3.509.' :
      field.type === 'percent' ? 'Use um valor de 0 a 100, como 94,8.' : 'Use um número como 12 ou 1,5.';
  }
}

function fillFields(keepFocus = false) {
  const edition = currentEdition();
  sections.querySelectorAll('[data-field]').forEach(input => {
    const key = input.dataset.field;
    const field = fields[key];
    if (!keepFocus || document.activeElement !== input) {
      if (field) {
        input.value = hasValue(edition, field) ? fieldValue(edition, field).value : edition.values[key] ?? '';
      } else {
        input.value = edition[key] ?? '';
      }
    }
    if (field) markError(input, field);
  });
  sections.querySelectorAll('[data-unit]').forEach(input => {
    input.value = fieldUnit(edition, fields[input.dataset.unit]);
  });
  renderProgress();
}

function renderProgress() {
  const edition = currentEdition();
  const count = fieldList.filter(field => hasValue(edition, field)).length;
  const total = fieldList.length;
  byId('progress-label').textContent = count + ' de ' + total + ' indicadores preenchidos';
  const meter = byId('progress-meter');
  meter.setAttribute('aria-valuenow', String(count));
  meter.setAttribute('aria-valuemax', String(total));
  meter.style.setProperty('--progress', (count * 100 / total) + '%');
  byId('editor-note').hidden = count === total;
}

function onEdit(event) {
  const input = event.target;
  const key = input.dataset.field ?? input.dataset.unit;
  if (!key) return;
  const next = latestEdition();
  if (input.dataset.unit) {
    next.units[key] = input.value;
  } else if (fields[key]) {
    next.values[key] = input.value;
    markError(input, fields[key]);
  } else {
    next[key] = input.value;
  }
  persist(next);
  renderProgress();
  const cardIndex = indexByField.get(key);
  if (cardIndex < cards.length) planDrawing([cardIndex], cardIndex === activeIndex);
}

let frame = 0;
let mainDirty = false;
const dirtyThumbs = new Set();
const allCards = cards.map((_, index) => index);
function planDrawing(indexes = [], updateMain = true) {
  indexes.forEach(index => dirtyThumbs.add(index));
  mainDirty ||= updateMain;
  if (!prepared || frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    const edition = currentEdition();
    if (mainDirty) {
      drawArtwork(art, format, activeIndex, edition, activePeriod);
      art.setAttribute('aria-label', summaryFor(edition, cards[activeIndex], activePeriod, format));
    }
    for (const index of dirtyThumbs) {
      const image = thumbButtons[index].querySelector('canvas');
      const scale = Math.min(76 / format.width, 48 / format.height);
      drawArtwork(image, format, index, edition, activePeriod, scale * 2);
      image.style.width = Math.round(format.width * scale) + 'px';
      image.style.height = Math.round(format.height * scale) + 'px';
    }
    mainDirty = false;
    dirtyThumbs.clear();
  });
}

function fitArt() {
  const styles = getComputedStyle(stage);
  const roomW = stage.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
  const roomH = stage.clientHeight - parseFloat(styles.paddingTop) - parseFloat(styles.paddingBottom);
  const scale = Math.max(0, Math.min(roomW / format.width, roomH / format.height));
  artFrame.style.width = Math.floor(format.width * scale) + 'px';
  artFrame.style.height = Math.floor(format.height * scale) + 'px';
}

function renderSelection() {
  formatButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(format === FORMATS[index])));
  thumbButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(activeIndex === index)));
  byId('stage-prev').disabled = activeIndex === 0;
  byId('stage-next').disabled = activeIndex === cards.length - 1;
  byId('gallery-count').textContent = (activeIndex + 1) + ' de ' + cards.length + ' · ' + cards[activeIndex].name;
  byId('dimensions').textContent = format.width + ' × ' + format.height + ' px · ' + format.use;
  byId('download-card-name').textContent = cards[activeIndex].name + ' · ' + format.label;
  byId('download-all-info').textContent = (cards.length * FORMATS.length) + ' imagens em um ZIP';
  byId('download-carousel-info').textContent = cards.length + ' imagens em ZIP · ' + format.label;
}

function selectCard(index) {
  if (index < 0 || index >= cards.length) return;
  activeIndex = index;
  selectSection(cards[index].id);
  renderSelection();
  planDrawing();
  const button = thumbButtons[index];
  const start = button.offsetLeft - thumbnails.offsetLeft;
  if (start < thumbnails.scrollLeft || start + button.offsetWidth > thumbnails.scrollLeft + thumbnails.clientWidth) {
    thumbnails.scrollLeft = start - (thumbnails.clientWidth - button.offsetWidth) / 2;
  }
}

function createGallery() {
  const names = ['Capa', 'Fiscalização', 'Registro', 'Atendimento', 'Ética e ouvidoria', 'Educação', 'Jurídico', 'Encerramento'];
  cards.forEach((card, index) => {
    const button = element('button', 'thumb');
    button.type = 'button';
    button.setAttribute('aria-label', 'Ver card ' + (index + 1) + ' — ' + card.name);
    button.title = card.name;
    const image = element('span', 'thumb-art');
    const canvas = element('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    image.append(canvas);
    button.append(image, element('span', 'thumb-label', names[index]));
    button.addEventListener('click', () => selectCard(index));
    thumbnails.append(button);
    thumbButtons.push(button);
  });
  FORMATS.forEach((option, index) => {
    const button = element('button', 'format-button');
    button.type = 'button';
    button.setAttribute('aria-label', option.label + ' · ' + option.use);
    button.title = option.label + ' · ' + option.width + ' × ' + option.height + ' px';
    button.append(icon(['feed', 'story', 'wide'][index]), document.createTextNode(option.label));
    button.addEventListener('click', () => {
      format = option;
      renderSelection();
      fitArt();
      planDrawing(allCards);
    });
    formatGroup.append(button);
    formatButtons.push(button);
  });
}

function showNotice(message) {
  const notice = byId('notice');
  clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.hidden = false;
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 3600);
}

async function copyCaption() {
  const field = byId('field-caption');
  try {
    await navigator.clipboard.writeText(field.value);
    showNotice('Legenda copiada.');
  } catch {
    field.focus();
    field.select();
    if (document.execCommand('copy')) {
      showNotice('Legenda copiada.');
    } else {
      showNotice('Texto selecionado. Use o comando de copiar do seu dispositivo.');
    }
  }
}

function changeEdition(period, startWithData = false) {
  activePeriod = period;
  keepSelection();
  renderEditionChoices();
  fillFields();
  if (startWithData) selectCard(1);
  planDrawing(allCards);
}

function chosenPeriod() {
  return newYear.value + '-' + newMonth.value;
}

function updateDialog() {
  const exists = editions.has(chosenPeriod());
  byId('new-feedback').textContent = exists ? 'Já existe uma edição para esse mês.' : '';
  byId('create-edition').textContent = exists ? 'Abrir edição' : 'Criar edição';
}

function showDialog() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('pt-BR', {
    year: 'numeric', month: '2-digit', timeZone: 'America/Sao_Paulo',
  }).formatToParts(new Date()).map(part => [part.type, part.value]));
  newMonth.value = parts.month;
  newYear.value = parts.year;
  updateDialog();
  dialog.showModal();
}

function setDownloadOptions(open) {
  downloadOptions.hidden = !open;
  downloadButton.setAttribute('aria-expanded', String(open));
}

function blobFromCanvas(canvas) {
  return new Promise((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error('Falha ao converter imagem.')), 'image/png',
  ));
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = element('a');
  anchor.download = filename;
  anchor.href = url;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

const fileRatio = selected => selected.label.replace(':', 'x');

async function exportImages(mode) {
  if (exporting) return;
  setDownloadOptions(false);
  downloadButton.focus();
  const edition = currentEdition();
  const invalid = fieldList.find(field => Number.isNaN(parseValue(edition.values[field.key], field.type)));
  if (invalid) {
    selectCard(indexByField.get(invalid.key));
    byId('field-' + invalid.key).focus();
    showNotice('Revise o número destacado antes de exportar.');
    return;
  }

  const selectedFormat = format;
  const selectedIndex = activeIndex;
  const period = activePeriod;
  const prefix = 'CRO-MG_' + period + '_';
  const canvas = element('canvas');
  const filename = (option, index) => prefix + fileRatio(option) + '_' +
    String(index + 1).padStart(2, '0') + '_' + cards[index].id + '.png';
  exporting = true;
  downloadButton.disabled = true;
  try {
    await artReady;
    if (mode === 'card') {
      drawArtwork(canvas, selectedFormat, selectedIndex, edition, period);
      triggerDownload(await blobFromCanvas(canvas), filename(selectedFormat, selectedIndex));
      showNotice('PNG pronto para download.');
    } else {
      showNotice('Preparando as imagens do carrossel…');
      const selected = mode === 'all' ? FORMATS : [selectedFormat];
      const images = [];
      for (const option of selected) {
        for (const index of allCards) {
          drawArtwork(canvas, option, index, edition, period);
          const png = await blobFromCanvas(canvas);
          images.push({
            name: (selected.length > 1 ? fileRatio(option) + '/' : '') + filename(option, index),
            bytes: new Uint8Array(await png.arrayBuffer()),
          });
        }
      }
      const zip = makeZip(images);
      triggerDownload(zip, prefix + (mode === 'all' ? '3-formatos' : fileRatio(selectedFormat)) + '.zip');
      showNotice(images.length + ' imagens prontas para download.');
    }
  } catch {
    showNotice('Não foi possível gerar as imagens. Tente novamente.');
  } finally {
    exporting = false;
    downloadButton.disabled = false;
  }
}

document.querySelectorAll('[data-icon]').forEach(el => putIcon(el, el.dataset.icon));
buildSections();
createGallery();
renderSaveState();
renderEditionChoices();
fillFields();
selectSection(openSection);
renderSelection();
newMonth.replaceChildren(...MONTHS.map((month, i) => new Option(month, String(i + 1).padStart(2, '0'))));

editionSelect.addEventListener('change', () => changeEdition(editionSelect.value));
sections.addEventListener('input', onEdit);
sections.addEventListener('focusout', event => {
  const field = fields[event.target.dataset.field];
  const edition = currentEdition();
  if (field && hasValue(edition, field)) event.target.value = fieldValue(edition, field).value;
});
byId('stage-prev').addEventListener('click', () => selectCard(activeIndex - 1));
byId('stage-next').addEventListener('click', () => selectCard(activeIndex + 1));
downloadButton.addEventListener('click', () => setDownloadOptions(downloadOptions.hidden));
downloadOptions.addEventListener('click', event => {
  const button = event.target.closest('[data-export]');
  if (button) exportImages(button.dataset.export);
});
document.addEventListener('click', event => {
  if (!byId('download-container').contains(event.target)) setDownloadOptions(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || downloadOptions.hidden) return;
  setDownloadOptions(false);
  downloadButton.focus();
});

byId('open-new').addEventListener('click', showDialog);
byId('cancel-new').addEventListener('click', () => dialog.close());
byId('close-new').addEventListener('click', () => dialog.close());
newMonth.addEventListener('change', updateDialog);
newYear.addEventListener('input', updateDialog);
byId('new-form').addEventListener('submit', event => {
  event.preventDefault();
  const period = chosenPeriod();
  if (!validPeriod(period)) return;
  const existing = editions.has(period);
  activePeriod = period;
  if (!existing) persist(newEdition(period));
  dialog.close();
  changeEdition(period, !existing);
  if (!existing) {
    byId('field-inspections').focus();
    showNotice('Edição de ' + periodLabel(period).toLocaleLowerCase('pt-BR') + ' criada.');
  }
});
window.addEventListener('storage', event => {
  if (!event.key?.startsWith(storagePrefix)) return;
  const period = event.key.slice(storagePrefix.length);
  if (!validPeriod(period)) return;
  const edition = readEdition(event.newValue, period);
  if (!edition) return;
  editions.set(period, edition);
  renderEditionChoices();
  if (period === activePeriod) {
    fillFields(true);
    planDrawing(allCards);
  }
});

new ResizeObserver(fitArt).observe(stage);
fitArt();
artReady.then(() => {
  prepared = true;
  planDrawing(allCards);
});
