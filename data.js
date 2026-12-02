export const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export const FORMATS = [
  { key: '45', label: '4:5', use: 'Feed', width: 1080, height: 1350 },
  { key: '916', label: '9:16', use: 'Stories e Reels', width: 1080, height: 1920 },
  { key: '169', label: '16:9', use: 'Horizontal', width: 1920, height: 1080 },
];

function indicator(key, label, type = 'count', details = {}) {
  return { key, label, type, ...details };
}

export const cards = [
  { id: 'capa', name: 'Capa', icon: 'cover' },
  {
    id: 'fiscalizacao', name: 'Fiscalização', icon: 'shield',
    groups: [{ fields: [
      indicator('inspections', 'Fiscalizações realizadas'),
      indicator('cities', 'Municípios fiscalizados'),
      indicator('complaints', 'Denúncias recebidas'),
      indicator('investigated', 'Denúncias apuradas'),
      indicator('notices', 'Notificações recebidas'),
    ] }],
  },
  {
    id: 'registro', name: 'Registro e inscrição', icon: 'card',
    groups: [{ fields: [
      indicator('professionals', 'Novas inscrições profissionais'),
      indicator('professionalTime', 'Tempo médio de efetivação da inscrição profissional', 'time', {
        unit: 'dias', attachTo: 'professionals', note: 'Prazo médio de efetivação',
      }),
      indicator('specialties', 'Registros de especialidades'),
      indicator('credentials', 'Carteiras profissionais emitidas'),
      indicator('requests', 'Solicitações cadastrais concluídas'),
      indicator('companies', 'Inscrições de pessoas jurídicas'),
      indicator('companyTime', 'Tempo médio de efetivação da inscrição de pessoa jurídica', 'time', {
        unit: 'dias', attachTo: 'companies', note: 'Prazo médio de efetivação',
      }),
    ] }],
  },
  {
    id: 'atendimento', name: 'Atendimento ao inscrito', icon: 'headphones',
    groups: [{ fields: [
      indicator('calls', 'Atendimentos pela Central telefônica'),
      indicator('callTime', 'Tempo médio de atendimento ou resolução pela Central', 'time', {
        unit: 'minutos', attachTo: 'calls', note: 'Tempo médio de atendimento ou resolução',
      }),
      indicator('resolved', 'Solicitações concluídas', 'percent'),
      indicator('whatsapp', 'Atendimentos pelo WhatsApp'),
      indicator('whatsappTime', 'Tempo médio de atendimento ou resolução pelo WhatsApp', 'time', {
        unit: 'horas', attachTo: 'whatsapp', note: 'Tempo médio de atendimento ou resolução',
      }),
      indicator('emails', 'Atendimentos por e-mail'),
    ] }],
  },
  {
    id: 'etica-ouvidoria', name: 'Ética e ouvidoria', icon: 'scale',
    groups: [
      { label: 'Ética e processos éticos', fields: [
        indicator('judged', 'Processos éticos julgados'),
        indicator('hearings', 'Audiências realizadas'),
        indicator('initiated', 'Processos éticos instaurados'),
      ] },
      { label: 'Ouvidoria', fields: [
        indicator('received', 'Manifestações recebidas'),
        indicator('answered', 'Manifestações respondidas'),
        indicator('forwarded', 'Manifestações encaminhadas aos setores responsáveis'),
        indicator('responseTime', 'Tempo médio de resposta', 'time', { unit: 'dias' }),
      ] },
    ],
  },
  {
    id: 'educacao', name: 'Educação e capacitação', artName: 'Educação e capacitação permanente', icon: 'education',
    groups: [
      { label: 'Programa de Educação Permanente (PEP)', mode: 'pepMode', fields: [
        indicator('pep', 'Edições do PEP', 'count', { singular: 'Edição do PEP' }),
        indicator('pepCertified', 'Participantes certificados pelo PEP'),
      ] },
      { label: 'CUIDA', mode: 'cuidaMode', fields: [
        indicator('cuida', 'Edições do CUIDA', 'count', { singular: 'Edição do CUIDA' }),
        indicator('cuidaCertified', 'Participantes certificados pelo CUIDA'),
      ] },
    ],
  },
  {
    id: 'juridico', name: 'Jurídico', icon: 'scale',
    groups: [{ fields: [
      indicator('judicialProceedings', 'Expedientes judiciais'),
      indicator('salaryFloorNotices', 'Notificações de piso salarial'),
      indicator('legalOpinions', 'Pareceres'),
      indicator('noticesAndOfficialLetters', 'Notificações/ofícios'),
    ] }],
  },
  { id: 'encerramento', name: 'Encerramento', icon: 'quote' },
];

export const fieldList = cards.flatMap(card => card.groups ?? []).flatMap(group => group.fields);
export const fields = Object.fromEntries(fieldList.map(field => [field.key, field]));

export const textFields = {
  cover: [
    { key: 'tagline', label: 'Subtítulo da capa', maxLength: 75, rows: 1 },
    { key: 'coverFeed', label: 'Chamada da capa no feed', maxLength: 145, rows: 2 },
    { key: 'coverOther', label: 'Chamada para stories e horizontal', maxLength: 145, rows: 2 },
  ],
  closing: [
    { key: 'closingTitle', label: 'Mensagem principal', maxLength: 145, rows: 3 },
    { key: 'closingBody', label: 'Texto de apoio', maxLength: 225, rows: 3 },
  ],
  caption: [{ key: 'caption', label: 'Legenda da publicação', maxLength: 2200, rows: 12 }],
};

export const timeUnits = { minutos: 'minuto', horas: 'hora', dias: 'dia' };
export const eventModes = ['', 'On-line', 'Presencial', 'Híbrido'];

export const EXAMPLE_PERIOD = '2026-09';
const exampleValues = {
  inspections: '3509', cities: '164', complaints: '87', investigated: '62', notices: '239',
  professionals: '594', professionalTime: '11', specialties: '109', credentials: '160',
  requests: '369', companies: '234', companyTime: '8',
  calls: '2913', callTime: '12', resolved: '94,8', whatsapp: '2366', whatsappTime: '2', emails: '259',
  judged: '8', hearings: '37', initiated: '26', received: '16', answered: '16', forwarded: '8', responseTime: '4',
  pep: '3', pepCertified: '129', cuida: '1', cuidaCertified: '34',
};

export function periodParts(period) {
  return { month: MONTHS[Number(period.slice(5, 7)) - 1], year: period.slice(0, 4) };
}

export function periodLabel(period) {
  const { month, year } = periodParts(period);
  return month + ' de ' + year;
}

export function validPeriod(period) {
  return typeof period === 'string' && /^20\d{2}-(0[1-9]|1[0-2])$/.test(period);
}

function defaultCaption(period) {
  const month = periodParts(period).month.toLocaleLowerCase('pt-BR');
  return [
    'Em ' + month + ', o CRO-MG esteve presente em ações de fiscalização, atendimento aos inscritos, registro profissional, apuração de denúncias, processos éticos e iniciativas de educação e capacitação.',
    'Os resultados refletem a atuação de diferentes setores do Conselho, que trabalham diariamente para fortalecer o exercício profissional, valorizar a categoria e contribuir para uma Odontologia cada vez mais ética e segura.',
    'Confira o carrossel e conheça os principais números do mês de ' + month + '.',
    'CRO-MG: compromisso que se traduz em trabalho e resultados.',
  ].join('\n\n');
}

export function newEdition(period, sample = false) {
  return {
    values: sample ? { ...exampleValues } : {},
    units: {},
    pepMode: sample ? 'On-line' : '',
    cuidaMode: sample ? 'On-line' : '',
    tagline: 'Informação • Transparência • Resultados',
    coverFeed: 'Arraste para o lado e conheça os resultados da atuação do Conselho.',
    coverOther: 'Conheça os resultados da atuação do Conselho.',
    closingTitle: 'Por trás de cada resultado, pessoas. Por trás de cada ação, compromisso.',
    closingBody: 'O CRO-MG segue atuando pela valorização da Odontologia, pela ética profissional e pela proteção da sociedade.',
    caption: defaultCaption(period),
  };
}

const numberFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
export function parseValue(raw, type) {
  let value = String(raw ?? '').trim();
  if (type === 'percent') value = value.replace(/\s*%$/, '');
  if (type !== 'count' && /^\d+\.\d{1,2}$/.test(value)) value = value.replace('.', ',');
  if (!value) return null;
  const integer = '(?:\\d+|\\d{1,3}(?:\\.\\d{3})+)';
  const pattern = type === 'count' ? new RegExp('^' + integer + '$') :
    new RegExp('^' + integer + '(?:,\\d{1,2})?$');
  if (!pattern.test(value)) return NaN;
  const number = Number(value.replaceAll('.', '').replace(',', '.'));
  if (!Number.isSafeInteger(Math.round(number * 100)) || (type === 'percent' && number > 100)) return NaN;
  return number;
}

export function hasValue(edition, field) {
  return Number.isFinite(parseValue(edition.values[field.key], field.type));
}

export function fieldUnit(edition, field) {
  const unit = edition.units[field.key] ?? field.unit;
  return timeUnits[unit] ? unit : field.unit;
}

export function fieldValue(edition, field) {
  const value = parseValue(edition.values[field.key], field.type);
  if (!Number.isFinite(value)) return { value: '—', suffix: '' };
  const unit = field.type === 'time' ? fieldUnit(edition, field) : '';
  return {
    value: numberFormat.format(value),
    suffix: field.type === 'percent' ? '%' : value === 1 ? timeUnits[unit] ?? '' : unit,
  };
}

export function displayedLabel(edition, field) {
  return field.singular && parseValue(edition.values[field.key], field.type) === 1 ? field.singular : field.label;
}

export function summaryFor(edition, card, period, format) {
  if (card.id === 'capa') {
    return ['CRO-MG em Números', periodLabel(period), edition.tagline,
      format.key === '45' ? edition.coverFeed : edition.coverOther].filter(Boolean).join('. ');
  }
  if (card.id === 'encerramento') {
    return [card.name, periodLabel(period), edition.closingTitle, edition.closingBody].filter(Boolean).join('. ');
  }
  return [card.name, periodLabel(period), ...(card.groups ?? []).flatMap(group => [
    group.label, edition[group.mode], ...group.fields.map(field => {
      const { value, suffix } = fieldValue(edition, field);
      return displayedLabel(edition, field) + ' ' + value + (suffix && suffix !== '%' ? ' ' : '') + suffix;
    }),
  ])].filter(Boolean).join('. ');
}
