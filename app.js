/* ═══════════════════════════════════════════════════════════
   Фидли — калькулятор стоимости подписки
   Вся ценовая модель вынесена в CONFIG — правьте цифры там.
   ═══════════════════════════════════════════════════════════ */

const CONFIG = {
	// Базовая цена за один филиал в месяц (до скидок и множителей)
	basePerBranch: 1200,

	// Разовая плата за подключение и настройку, за филиал
	// 150 филиалов × 1000 = 150 000 ₽ (пример с сетью ДДХ)
	setupPerBranch: 1000,

	// Скидка при оплате сразу за год
	annualDiscount: 0.15,

	// Скидка за объём — чем больше сеть, тем дешевле филиал
	volumeTiers: [
		{ min: 1,   max: 5,     discount: 0.00 },
		{ min: 6,   max: 20,    discount: 0.12 },
		{ min: 21,  max: 50,    discount: 0.24 },
		{ min: 51,  max: 100,   discount: 0.36 },
		{ min: 101, max: 300,   discount: 0.46 },
		{ min: 301, max: 99999, discount: 0.50 },
	],

	// Объём отзывов — множитель к цене за филиал (больше отзывов = больше обработки)
	reviewTiers: [
		{ id: 'low',     label: 'До 100',      sub: 'отзывов / филиал в мес', mult: 1.00 },
		{ id: 'medium',  label: '100–500',     sub: 'отзывов / филиал в мес', mult: 1.06 },
		{ id: 'high',    label: '500–1 500',   sub: 'отзывов / филиал в мес', mult: 1.12 },
		{ id: 'extreme', label: '1 500+',      sub: 'отзывов / филиал в мес', mult: 1.20 },
	],

	// Источники отзывов. Яндекс Карты и 2ГИС включены в базу, остальные — доплата за филиал
	sources: [
		{ id: 'yandex',    name: 'Яндекс Карты', included: true,  price: 0  },
		{ id: 'gis2',      name: '2ГИС',         included: true,  price: 0  },
		{ id: 'google',    name: 'Google Maps',  included: false, price: 50 },
		{ id: 'instagram', name: 'Instagram',    included: false, price: 70 },
		{ id: 'telegram',  name: 'Telegram',     included: false, price: 40 },
		{ id: 'vk',        name: 'ВКонтакте',    included: false, price: 40 },
		{ id: 'avito',     name: 'Avito',        included: false, price: 50 },
		{ id: 'flamp',     name: 'Flamp',        included: false, price: 30 },
		{ id: 'otzovik',   name: 'Otzovik',      included: false, price: 30 },
	],

	// Модули. type: 'perBranch' — цена за филиал; 'flat' — фиксированная за всю сеть
	modules: [
		{
			id: 'ai', name: 'ИИ-ответы на отзывы', type: 'perBranch', price: 100,
			desc: 'Нейросеть пишет ответы в вашем тоне — остаётся проверить и опубликовать.',
			icon: 'sparkles', image: 'assets/feat-ai.png',
			benefits: ['Ответы в тоне вашего бренда', 'Массовая генерация на сотни отзывов', 'Публикация в один клик'],
		},
		{
			id: 'competitors', name: 'Анализ конкурентов', type: 'perBranch', price: 60,
			desc: 'Сравнение рейтинга и тем с конкурентами по точкам и регионам.',
			icon: 'swords',
			benefits: ['Ваш рейтинг против рынка', 'Срез по точкам и регионам', 'Где вы теряете клиентов'],
		},
		{
			id: 'notifications', name: 'Умные уведомления', type: 'perBranch', price: 30,
			desc: 'Telegram, Email и push при критичных отзывах и просадке рейтинга.',
			icon: 'bell', image: 'assets/feat-notifications.png',
			benefits: ['Telegram, Email и push', 'Алерт о критичном отзыве', 'Просрочки и просадка рейтинга'],
		},
		{
			id: 'analytics', name: 'Расширенная аналитика', type: 'perBranch', price: 50,
			desc: 'Дашборды по темам и тональности, выгрузка в CSV, отчёты по сети.',
			icon: 'chart', image: 'assets/feat-analytics.png',
			benefits: ['Дашборды по темам и тональности', 'Выгрузка в CSV', 'Отчёты по всей сети'],
		},
		{
			id: 'api', name: 'API и интеграции', type: 'flat', price: 2000,
			desc: 'REST API, вебхуки и интеграция с вашими внутренними системами.',
			icon: 'code',
			benefits: ['REST API и вебхуки', 'Интеграция с CRM и BI', 'Документация и песочница'],
		},
		{
			id: 'support', name: 'Менеджер и поддержка 24/7', type: 'flat', price: 4000,
			desc: 'Персональный менеджер, приоритетная линия и помощь с подключением.',
			icon: 'headset',
			benefits: ['Персональный менеджер', 'Приоритетная линия 24/7', 'Помощь с подключением точек'],
		},
	],

	// Готовые сценарии для быстрого старта
	presets: [
		{
			id: 'start', name: 'Старт', desc: 'Небольшой бизнес, 1–5 точек',
			state: { branches: 3, reviewVolume: 'low', sources: ['yandex', 'gis2'], modules: [], billing: 'monthly' },
		},
		{
			id: 'business', name: 'Бизнес', desc: 'Растущая сеть, акцент на ответах',
			recommended: true,
			state: { branches: 30, reviewVolume: 'medium', sources: ['yandex', 'gis2', 'google', 'telegram'], modules: ['ai', 'notifications'], billing: 'annual' },
		},
		{
			id: 'network', name: 'Сеть', desc: 'Федеральная сеть, всё включено',
			state: { branches: 150, reviewVolume: 'high', sources: ['yandex', 'gis2', 'google', 'instagram', 'telegram', 'vk'], modules: ['ai', 'competitors', 'notifications', 'analytics', 'api', 'support'], billing: 'annual' },
		},
	],
};

// ─────────────── SVG-иконки ───────────────
const ICONS = {
	check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
	sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>',
	swords: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/></svg>',
	bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
	chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
	code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
	headset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
	star: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26"/></svg>',
	percent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
};

// ─────────────── FAQ ───────────────
const FAQ = [
	{
		q: 'Что входит в базовый тариф?',
		a: 'Сбор отзывов с Яндекс Карт и 2ГИС, лента всех отзывов с фильтрами, базовый дашборд, ручные ответы и до 5 пользователей в команде. Этого достаточно, чтобы начать работать с репутацией сразу после подключения.',
	},
	{
		q: 'Как считается скидка за объём?',
		a: 'Чем больше филиалов — тем дешевле каждый. От 6 точек — −12%, от 21 — −24%, от 51 — −36%, от 101 — −46%, от 301 — −50% к цене за филиал. Скидка применяется автоматически ко всей сети.',
	},
	{
		q: 'Что такое плата за подключение?',
		a: 'Разовый платёж за привязку точек к источникам, импорт истории отзывов и первичную настройку категорий и ИИ под ваш бренд. Считается как 1 000 ₽ за филиал: например, сеть из 150 точек — 150 000 ₽ единоразово.',
	},
	{
		q: 'Можно ли поменять тариф потом?',
		a: 'Да. Источники, модули и количество филиалов меняются в любой момент — пересчёт происходит со следующего платёжного периода. При переходе на годовую оплату скидка применяется сразу.',
	},
	{
		q: 'Есть ли пробный период?',
		a: 'Да, мы открываем демо-доступ на вашу сеть с реальными отзывами на 14 дней. Плата за подключение в это время не взимается — вы платите, только когда решите остаться.',
	},
];

// ═══════════════════ Состояние ═══════════════════
const state = {
	branches: 10,
	reviewVolume: 'low',
	sources: ['yandex', 'gis2'],
	modules: [],
	billing: 'monthly',
};

// ═══════════════════ Хелперы ═══════════════════
const fmt = n => Math.round(n).toLocaleString('ru-RU');
const fmtRub = n => fmt(n) + ' ₽';
const $ = sel => document.querySelector(sel);

// Склонение слова «филиал»
function pluralBranch(n) {
	const a = Math.abs(n) % 100, l = a % 10;
	if (a > 10 && a < 20) return 'филиалов';
	if (l === 1) return 'филиал';
	if (l >= 2 && l <= 4) return 'филиала';
	return 'филиалов';
}

function getVolumeTier(branches) {
	return CONFIG.volumeTiers.find(t => branches >= t.min && branches <= t.max)
		|| CONFIG.volumeTiers[CONFIG.volumeTiers.length - 1];
}

// ═══════════════════ Расчёт цены ═══════════════════
function calc() {
	const branches = Math.max(1, state.branches);
	const tier = getVolumeTier(branches);
	const reviewTier = CONFIG.reviewTiers.find(r => r.id === state.reviewVolume) || CONFIG.reviewTiers[0];

	// Цена за филиал: база × (1 − скидка за объём) × множитель объёма отзывов
	const perBranch = CONFIG.basePerBranch * (1 - tier.discount) * reviewTier.mult;
	const baseMonthly = perBranch * branches;

	// Доп. источники
	let sourcesMonthly = 0;
	const sourceLines = [];
	CONFIG.sources.forEach(s => {
		if (s.included || !state.sources.includes(s.id)) return;
		const cost = s.price * branches;
		sourcesMonthly += cost;
		sourceLines.push({ name: s.name, cost });
	});

	// Модули
	let modulesMonthly = 0;
	const moduleLines = [];
	CONFIG.modules.forEach(m => {
		if (!state.modules.includes(m.id)) return;
		const cost = m.type === 'perBranch' ? m.price * branches : m.price;
		modulesMonthly += cost;
		moduleLines.push({ name: m.name, cost, type: m.type });
	});

	const subtotal = baseMonthly + sourcesMonthly + modulesMonthly;
	const billingMult = state.billing === 'annual' ? (1 - CONFIG.annualDiscount) : 1;
	const monthlyTotal = subtotal * billingMult;
	const perBranchEffective = monthlyTotal / branches;
	const yearlyTotal = monthlyTotal * 12;
	const setup = CONFIG.setupPerBranch * branches;

	return {
		branches, tier, reviewTier,
		baseMonthly, sourcesMonthly, modulesMonthly,
		sourceLines, moduleLines,
		subtotal, monthlyTotal, perBranchEffective, yearlyTotal, setup,
		annualSaving: subtotal * CONFIG.annualDiscount * 12,
	};
}

// ═══════════════════ Анимация числа ═══════════════════
let lastPrice = 0;
function animatePrice(el, to) {
	const from = lastPrice;
	lastPrice = to;
	const dur = 420;
	const start = performance.now();
	function frame(now) {
		const p = Math.min((now - start) / dur, 1);
		const eased = 1 - Math.pow(1 - p, 3);
		el.textContent = fmt(from + (to - from) * eased);
		if (p < 1) requestAnimationFrame(frame);
	}
	requestAnimationFrame(frame);
}

// ═══════════════════ Рендер: статичные блоки ═══════════════════
function renderPresets() {
	$('#presets').innerHTML = CONFIG.presets.map(p => {
		// прикинем цену пресета для подписи
		const saved = { ...state };
		Object.assign(state, JSON.parse(JSON.stringify(p.state)));
		const r = calc();
		Object.assign(state, saved);
		return `
			<button class="preset" data-preset="${p.id}">
				${p.recommended ? '<span class="preset__badge">Популярный</span>' : ''}
				<div class="preset__name">${p.name}</div>
				<div class="preset__desc">${p.desc}</div>
				<div class="preset__price">от <b>${fmtRub(r.monthlyTotal)}</b>/мес</div>
				<div class="preset__meta">${p.state.branches} ${pluralBranch(p.state.branches)} · подключение ${fmtRub(r.setup)}</div>
			</button>`;
	}).join('');

	$('#presets').addEventListener('click', e => {
		const btn = e.target.closest('[data-preset]');
		if (!btn) return;
		const preset = CONFIG.presets.find(p => p.id === btn.dataset.preset);
		Object.assign(state, JSON.parse(JSON.stringify(preset.state)));
		syncAllControls();
		render();
	});
}

function renderReviewVolume() {
	$('#reviewVolume').innerHTML = CONFIG.reviewTiers.map(r => `
		<button class="optcard" data-review="${r.id}">
			<div class="optcard__label">${r.label}</div>
			<div class="optcard__sub">${r.sub}</div>
			<div class="optcard__mult">${r.mult === 1 ? 'базовая цена' : '×' + r.mult.toFixed(2)}</div>
		</button>`).join('');

	$('#reviewVolume').addEventListener('click', e => {
		const btn = e.target.closest('[data-review]');
		if (!btn) return;
		state.reviewVolume = btn.dataset.review;
		render();
	});
}

function renderSources() {
	$('#sources').innerHTML = CONFIG.sources.map(s => {
		if (s.included) {
			return `<span class="chip is-locked">${s.name} <span class="chip__tag">включено</span></span>`;
		}
		return `<button class="chip" data-source="${s.id}">
			${s.name} <span class="chip__price">+${s.price} ₽</span>
		</button>`;
	}).join('');

	$('#sources').addEventListener('click', e => {
		const btn = e.target.closest('[data-source]');
		if (!btn) return;
		const id = btn.dataset.source;
		const i = state.sources.indexOf(id);
		if (i === -1) state.sources.push(id); else state.sources.splice(i, 1);
		render();
	});
}

function renderModules() {
	$('#modules').innerHTML = CONFIG.modules.map(m => {
		const priceLabel = m.type === 'perBranch'
			? `+${m.price} ₽ за филиал`
			: `+${fmt(m.price)} ₽ за сеть`;
		return `
			<button class="modulecard" data-module="${m.id}">
				<span class="modulecard__icon">${ICONS[m.icon]}</span>
				<span class="modulecard__body">
					<span class="modulecard__name">${m.name}</span>
					<span class="modulecard__desc">${m.desc}</span>
					<span class="modulecard__price">${priceLabel}</span>
				</span>
				<span class="modulecard__check">${ICONS.check}</span>
			</button>`;
	}).join('');

	$('#modules').addEventListener('click', e => {
		const btn = e.target.closest('[data-module]');
		if (!btn) return;
		const id = btn.dataset.module;
		const i = state.modules.indexOf(id);
		if (i === -1) state.modules.push(id); else state.modules.splice(i, 1);
		render();
	});
}

// Мини-иллюстрации модулей — чистый HTML/CSS, без картинок
const VIZ = {
	base: `
		<div class="viz viz--feed">
			<div class="vzrow"><span class="vzdot"></span><div class="vzcol"><span class="vzstars">★★★★★</span><span class="vzbar" style="width:72%"></span></div></div>
			<div class="vzrow"><span class="vzdot vzdot--b"></span><div class="vzcol"><span class="vzstars">★★★★<i>★</i></span><span class="vzbar" style="width:90%"></span></div></div>
			<div class="vzrow"><span class="vzdot vzdot--c"></span><div class="vzcol"><span class="vzstars">★★★<i>★★</i></span><span class="vzbar" style="width:55%"></span></div></div>
		</div>`,
	ai: `
		<div class="viz viz--chat">
			<div class="vzbub vzbub--in">
				<span class="vzstars">★★<i>★★★</i></span>
				<span class="vzbar" style="width:80%"></span>
			</div>
			<div class="vzbub vzbub--out">
				<span class="vzspark">✦ ИИ</span>
				<span class="vzbar" style="width:92%"></span>
				<span class="vzbar" style="width:64%"></span>
			</div>
		</div>`,
	competitors: `
		<div class="viz viz--cmp">
			<div class="vzgrp"><span class="vzgbar" style="height:48%"></span><span class="vzgbar vzgbar--mute" style="height:74%"></span></div>
			<div class="vzgrp"><span class="vzgbar" style="height:82%"></span><span class="vzgbar vzgbar--mute" style="height:56%"></span></div>
			<div class="vzgrp"><span class="vzgbar" style="height:60%"></span><span class="vzgbar vzgbar--mute" style="height:70%"></span></div>
			<div class="vzgrp"><span class="vzgbar" style="height:92%"></span><span class="vzgbar vzgbar--mute" style="height:44%"></span></div>
			<div class="vzcmp-legend"><span><i></i>Вы</span><span><i class="mute"></i>Рынок</span></div>
		</div>`,
	notifications: `
		<div class="viz viz--toast">
			<div class="vztoast">
				<span class="vzic vzic--red">!</span>
				<div class="vzt-body"><span class="vzt-title">Критический отзыв</span><span class="vzt-sub">Москва · ТЦ Авиапарк</span></div>
				<span class="vzt-time">2 мин</span>
			</div>
			<div class="vztoast vztoast--ghost">
				<span class="vzic vzic--amber">↓</span>
				<div class="vzt-body"><span class="vzt-title">Просадка рейтинга</span></div>
			</div>
		</div>`,
	analytics: `
		<div class="viz viz--chart">
			<span class="vzcbar" style="height:34%"></span>
			<span class="vzcbar" style="height:58%"></span>
			<span class="vzcbar" style="height:44%"></span>
			<span class="vzcbar" style="height:74%"></span>
			<span class="vzcbar" style="height:54%"></span>
			<span class="vzcbar" style="height:90%"></span>
			<span class="vzcbar" style="height:78%"></span>
		</div>`,
	api: `
		<div class="viz viz--code">
			<span class="vzcl"><i class="vzkw">GET</i> /api/v1/reviews</span>
			<span class="vzcl vzcl--dim">&nbsp;&nbsp;"rating": 5,</span>
			<span class="vzcl vzcl--dim">&nbsp;&nbsp;"source": "yandex"</span>
			<span class="vzcl"><i class="vzok">● 200 OK</i></span>
		</div>`,
	support: `
		<div class="viz viz--support">
			<div class="vzav">М<span class="vzav-dot"></span></div>
			<div class="vzbub vzbub--out">
				<span class="vzbar" style="width:86%"></span>
				<span class="vzbar" style="width:58%"></span>
			</div>
		</div>`,
};

const BASE_BENEFITS = [
	'Сбор отзывов с Яндекс Карт и 2ГИС',
	'Лента отзывов с фильтрами и поиском',
	'Дашборд с рейтингом и динамикой',
	'Ручные ответы и до 5 пользователей',
];

// Содержимое превью карточки: реальный скриншот продукта или CSS-мокап
function vizContent(id, image, alt) {
	return image
		? `<img class="fcard__shot" src="${image}" alt="${alt}" loading="lazy" />`
		: (VIZ[id] || '');
}

function renderFeatures() {
	const baseCard = `
		<article class="fcard fcard--base">
			<div class="fcard__viz">${vizContent('base', 'assets/feat-sources.png', 'Источники отзывов в Фидли')}</div>
			<div class="fcard__body">
				<span class="fcard__badge">Базовый тариф</span>
				<h3 class="fcard__name">Готовый сервис управления отзывами</h3>
				<p class="fcard__desc">Всё, чтобы начать работать с репутацией сразу после подключения — без модулей и доплат.</p>
				<ul class="fcard__benefits">
					${BASE_BENEFITS.map(b => `<li>${ICONS.check}<span>${b}</span></li>`).join('')}
				</ul>
				<span class="fcard__price">от 600 ₽ за филиал</span>
			</div>
		</article>`;

	const mods = CONFIG.modules.map(m => {
		const priceLabel = m.type === 'perBranch'
			? `+${m.price} ₽ / филиал`
			: `+${fmt(m.price)} ₽ / сеть`;
		return `
			<article class="fcard">
				<div class="fcard__viz">${vizContent(m.id, m.image, m.name)}</div>
				<div class="fcard__body">
					<div class="fcard__head">
						<span class="fcard__icon">${ICONS[m.icon]}</span>
						<span class="fcard__price-tag">${priceLabel}</span>
					</div>
					<h3 class="fcard__name">${m.name}</h3>
					<p class="fcard__desc">${m.desc}</p>
					<ul class="fcard__benefits">
						${(m.benefits || []).map(b => `<li>${ICONS.check}<span>${b}</span></li>`).join('')}
					</ul>
				</div>
			</article>`;
	}).join('');

	$('#featuresGrid').innerHTML = baseCard + mods;
}

function renderFAQ() {
	$('#accordion').innerHTML = FAQ.map((f, i) => `
		<div class="acc" data-acc="${i}">
			<button class="acc__q">${f.q} <span class="acc__icon"></span></button>
			<div class="acc__a"><div class="acc__a-inner">${f.a}</div></div>
		</div>`).join('');

	$('#accordion').addEventListener('click', e => {
		const q = e.target.closest('.acc__q');
		if (!q) return;
		const acc = q.parentElement;
		const body = acc.querySelector('.acc__a');
		const open = acc.classList.toggle('is-open');
		body.style.maxHeight = open ? body.scrollHeight + 'px' : 0;
	});
}

// ═══════════════════ Синхронизация контролов с состоянием ═══════════════════
function syncAllControls() {
	const input = $('#branchesInput');
	// не перетираем поле, пока пользователь в нём печатает
	if (document.activeElement !== input) input.value = state.branches;
	$('#branchesRange').value = Math.min(state.branches, 500);
	document.querySelectorAll('#branchChips .chip').forEach(c =>
		c.classList.toggle('is-active', +c.dataset.branches === state.branches));
	document.querySelectorAll('#reviewVolume .optcard').forEach(c =>
		c.classList.toggle('is-active', c.dataset.review === state.reviewVolume));
	document.querySelectorAll('#sources .chip[data-source]').forEach(c =>
		c.classList.toggle('is-active', state.sources.includes(c.dataset.source)));
	document.querySelectorAll('#modules .modulecard').forEach(c =>
		c.classList.toggle('is-active', state.modules.includes(c.dataset.module)));
	document.querySelectorAll('#billing .segmented__btn').forEach(b =>
		b.classList.toggle('is-active', b.dataset.billing === state.billing));
}

// ═══════════════════ Рендер: сводка ═══════════════════
function render() {
	syncAllControls();
	const r = calc();

	animatePrice($('#priceMonthly'), r.monthlyTotal);
	$('#pricePerBranch').textContent = fmtRub(r.perBranchEffective) + '/мес';

	// бейдж скидки за объём
	const badge = $('#volumeBadge');
	if (r.tier.discount > 0) {
		badge.hidden = false;
		badge.textContent = `−${Math.round(r.tier.discount * 100)}% за объём`;
	} else {
		badge.hidden = true;
	}

	// детализация
	const lines = [];
	lines.push({
		name: `Базовый тариф`,
		note: `${r.branches} филиалов`,
		val: r.baseMonthly,
	});
	r.sourceLines.forEach(s => lines.push({ name: s.name, note: 'источник', val: s.cost }));
	r.moduleLines.forEach(m => lines.push({
		name: m.name,
		note: m.type === 'flat' ? 'на всю сеть' : 'модуль',
		val: m.cost,
	}));

	let html = lines.map(l => `
		<li>
			<span>${l.name} <em>· ${l.note}</em></span>
			<strong>${fmtRub(l.val)}</strong>
		</li>`).join('');

	if (state.billing === 'annual') {
		html += `
			<li class="is-muted">
				<span>Годовая скидка <em>· −${Math.round(CONFIG.annualDiscount * 100)}%</em></span>
				<strong>−${fmtRub(r.subtotal * CONFIG.annualDiscount)}</strong>
			</li>`;
	}
	$('#breakdown').innerHTML = html;

	$('#priceSetup').textContent = fmtRub(r.setup);

	// стоимость за год — показываем всегда, в выбранном режиме оплаты
	$('#priceYear').textContent = fmtRub(r.yearlyTotal);

	// первый платёж: подключение + первый период оплаты
	const isAnnual = state.billing === 'annual';
	$('#priceFirst').textContent = fmtRub(r.setup + (isAnnual ? r.yearlyTotal : r.monthlyTotal));
	$('#firstNote').textContent = isAnnual
		? 'подключение + год вперёд'
		: 'подключение + первый месяц';

	// подсказка про годовую экономию
	const saveEl = $('#annualSave');
	if (isAnnual) {
		saveEl.className = 'summary__save is-on';
		saveEl.innerHTML = `${ICONS.check}<span>Годовая оплата экономит вам <b>${fmtRub(r.annualSaving)}</b> в год</span>`;
	} else {
		saveEl.className = 'summary__save';
		saveEl.innerHTML = `${ICONS.percent}<span>При оплате за год сэкономите <b>${fmtRub(r.annualSaving)}</b> — выберите «За год» выше</span>`;
	}

	// прогресс к следующей скидке за объём
	renderVolumeHint(r);

	// липкая мини-плашка с ценой (моб.)
	$('#pbPrice').textContent = fmt(r.monthlyTotal);
	$('#pbSub').textContent = `${r.branches} ${pluralBranch(r.branches)} · ${isAnnual ? 'оплата за год' : 'помесячно'}`;

	// лёгкий пульс цены при пересчёте
	const pw = $('#priceMonthly').parentElement;
	pw.classList.remove('pulse');
	void pw.offsetWidth;
	pw.classList.add('pulse');

	// активный пресет
	document.querySelectorAll('.preset').forEach(p => {
		const preset = CONFIG.presets.find(x => x.id === p.dataset.preset);
		const match = JSON.stringify({ ...preset.state, sources: [...preset.state.sources].sort(), modules: [...preset.state.modules].sort() })
			=== JSON.stringify({ ...state, sources: [...state.sources].sort(), modules: [...state.modules].sort() });
		p.classList.toggle('is-active', match);
	});
}

// ═══════════════════ Контролы: филиалы и оплата ═══════════════════
function bindBranchControls() {
	const input = $('#branchesInput');
	const range = $('#branchesRange');

	const setBranches = (val, fromRange) => {
		let n = parseInt(val, 10);
		if (isNaN(n) || n < 1) n = 1;
		if (!fromRange && n > 5000) n = 5000;   // потолок при вводе руками
		state.branches = n;
		render();
	};

	range.addEventListener('input', () => setBranches(range.value, true));
	input.addEventListener('input', () => setBranches(input.value, false));
	input.addEventListener('blur', () => { input.value = state.branches; });

	$('#branchChips').addEventListener('click', e => {
		const chip = e.target.closest('.chip');
		if (!chip) return;
		setBranches(chip.dataset.branches, false);
	});

	$('#billing').addEventListener('click', e => {
		const btn = e.target.closest('.segmented__btn');
		if (!btn) return;
		state.billing = btn.dataset.billing;
		render();
	});
}

// ═══════════════════ Прогресс к скидке за объём ═══════════════════
function renderVolumeHint(r) {
	const el = $('#volumeHint');
	if (!el) return;
	const tiers = CONFIG.volumeTiers;
	const next = tiers[tiers.indexOf(r.tier) + 1];

	if (!next) {
		el.className = 'volume-hint is-max';
		el.innerHTML = `<div class="volume-hint__text">🎉 <b>Максимальная скидка −${Math.round(r.tier.discount * 100)}%</b> за объём уже применена</div>`;
		return;
	}

	const need = next.min - r.branches;
	const pct = Math.min(100, Math.max(4, ((r.branches - r.tier.min) / (next.min - r.tier.min)) * 100));
	el.className = 'volume-hint';
	el.innerHTML = `
		<div class="volume-hint__track"><div class="volume-hint__fill" style="width:${pct}%"></div></div>
		<div class="volume-hint__text">Ещё <b>${need} ${pluralBranch(need)}</b> — и скидка за объём вырастет до <b>−${Math.round(next.discount * 100)}%</b></div>`;
}

// ═══════════════════ Scroll-анимации появления ═══════════════════
function initReveal() {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const els = [...document.querySelectorAll(
		'.section__title, .section__sub, .preset, .calc__controls, .summary__card, .fcard, .acc, .cta__card, .trust, .proof__item, .proof__quote'
	)];
	const perParent = new Map();
	els.forEach(el => {
		el.classList.add('reveal');
		const c = perParent.get(el.parentElement) || 0;
		perParent.set(el.parentElement, c + 1);
		el.style.transitionDelay = (c * 0.06).toFixed(2) + 's';
	});
	const io = new IntersectionObserver(entries => {
		entries.forEach(e => {
			if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
		});
	}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
	els.forEach(el => io.observe(el));
}

// ═══════════════════ Липкая плашка с ценой (моб.) ═══════════════════
function initPricebar() {
	const bar = $('#pricebar');
	const summary = $('#summary');
	const cta = $('#cta');
	if (!bar || !summary || !cta) return;
	let summaryVisible = true, ctaVisible = false;
	const update = () => bar.classList.toggle('is-visible', !summaryVisible && !ctaVisible);

	new IntersectionObserver(es => { es.forEach(e => summaryVisible = e.isIntersecting); update(); },
		{ threshold: 0.18 }).observe(summary);
	new IntersectionObserver(es => { es.forEach(e => ctaVisible = e.isIntersecting); update(); },
		{ threshold: 0.08 }).observe(cta);
}

// ═══════════════════ Форма заявки → success ═══════════════════
function initForm() {
	const form = document.querySelector('.cta__form');
	if (!form) return;
	form.addEventListener('submit', e => {
		e.preventDefault();
		$('#ctaForm').classList.add('is-hidden');
		$('#ctaSuccess').classList.add('is-on');
	});
}

// ═══════════════════ Тень хедера при скролле ═══════════════════
function initHeaderShadow() {
	const header = document.querySelector('.header');
	if (!header) return;
	const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();
}

// ═══════════════════ Init ═══════════════════
renderPresets();
renderReviewVolume();
renderSources();
renderModules();
renderFeatures();
renderFAQ();
bindBranchControls();
render();
initReveal();
initPricebar();
initForm();
initHeaderShadow();
