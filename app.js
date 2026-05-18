/* ═══════════════════════════════════════════════════════════
   Фидли — калькулятор стоимости подписки.
   Вся ценовая модель в CONFIG — правьте цифры там.
   ═══════════════════════════════════════════════════════════ */

// Базовая цена за один филиал в месяц (до скидок и множителей)
const BASE_PRICE = 1500;

const CONFIG = {
	basePerBranch: BASE_PRICE,
	setupPerBranch: 1000,
	annualDiscount: 0.15,

	// Скидка за объём: пороги 10 / 50 / 100 / 300 филиалов → 10/20/30/40%
	volumeTiers: [
		{ min: 1,   max: 9,     discount: 0.00 },
		{ min: 10,  max: 49,    discount: 0.10 },
		{ min: 50,  max: 99,    discount: 0.20 },
		{ min: 100, max: 299,   discount: 0.30 },
		{ min: 300, max: 99999, discount: 0.40 },
	],

	// Объём отзывов на филиал в месяц. Множитель растёт — больше отзывов,
	// больше обработки. Но крупные объёмы автоматически получают скидку.
	reviewTiers: [
		{ id: 'low',     label: 'До 100',    sub: 'отзывов / филиал', mult: 1.0, discount: 0.00 },
		{ id: 'medium',  label: '100–500',   sub: 'отзывов / филиал', mult: 2.0, discount: 0.10 },
		{ id: 'high',    label: '500–1 500', sub: 'отзывов / филиал', mult: 3.5, discount: 0.20 },
		{ id: 'extreme', label: '1 500+',    sub: 'отзывов / филиал', mult: 5.0, discount: 0.30 },
	],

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

	// Дополнительные функции — повторяют ключевые возможности с главной (parts/keyfeatures.jsx)
	// Порядок — по возрастанию цены
	modules: [
		{ id: 'qr',         name: 'Офлайн-сбор через QR',  type: 'perBranch', price: 40,   icon: 'qr',       desc: 'QR-наклейки в зале — отзыв оставляется без поиска карточки.' },
		{ id: 'critical',   name: 'Критичные отзывы',      type: 'perBranch', price: 50,   icon: 'bell',     desc: 'ИИ выделяет негатив и риски, шлёт алёрты ответственным.' },
		{ id: 'aianalysis', name: 'ИИ-анализ текста',      type: 'perBranch', price: 80,   icon: 'tag',      desc: 'Темы, тональность и теги для каждого отзыва автоматически.' },
		{ id: 'autoreply',  name: 'Автоответы ИИ',         type: 'perBranch', price: 100,  icon: 'sparkles', desc: 'Нейросеть пишет ответы в вашем тоне — остаётся проверить и опубликовать.' },
		{ id: 'tgbot',      name: 'Телеграм-бот',          type: 'flat',      price: 1500, icon: 'message',  desc: 'Отзывы и алёрты в Telegram-чат команды или руководителя.' },
		{ id: 'api',        name: 'API и интеграции',      type: 'flat',      price: 2000, icon: 'code',     desc: 'REST API и вебхуки для CRM, BI и внутренних систем.' },
	],

	plans: [
		{
			id: 'start', name: 'Старт', eyebrow: 'Starter',
			desc: 'Небольшой бизнес, 1–5 точек',
			state: { branches: 3, reviewVolume: 'low', sources: ['yandex', 'gis2'], modules: [], billing: 'monthly' },
			bullets: ['2 источника в базе', 'Лента отзывов и дашборд', 'До 5 пользователей', 'Помесячная оплата'],
		},
		{
			id: 'business', name: 'Бизнес', eyebrow: 'Business', popular: true,
			desc: 'Растущая сеть, акцент на ответах',
			state: { branches: 30, reviewVolume: 'medium', sources: ['yandex', 'gis2', 'google', 'telegram'], modules: ['autoreply', 'critical', 'tgbot'], billing: 'annual' },
			bullets: ['+2 источника: Google Maps, Telegram', 'Автоответы ИИ и Telegram-бот', 'Критичные отзывы с алёртами', 'Скидка за объём −10%'],
		},
		{
			id: 'network', name: 'Сеть', eyebrow: 'Network',
			desc: 'Федеральная сеть, всё включено',
			state: { branches: 150, reviewVolume: 'high', sources: ['yandex', 'gis2', 'google', 'instagram', 'telegram', 'vk'], modules: ['autoreply', 'aianalysis', 'critical', 'api', 'tgbot', 'qr'], billing: 'annual' },
			bullets: ['6 источников отзывов', 'Все 6 дополнительных функций', 'Скидка за объём −30%', 'Годовая оплата −15%'],
		},
	],
};

// ─────────────── SVG-иконки ───────────────
const ICONS = {
	check:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
	checkSm:  '<svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 7 L6 11 L12 3" stroke="var(--pos)" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
	arrow:    '<svg width="12" height="12" viewBox="0 0 12 12"><path d="M3 6 L9 6 M6 3 L9 6 L6 9" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
	sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>',
	swords:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/></svg>',
	bell:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
	chart:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
	code:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
	headset:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
	tag:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
	message:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
	qr:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><line x1="14" y1="14" x2="14" y2="17"/><line x1="17" y1="14" x2="20" y2="14"/><line x1="20" y1="17" x2="20" y2="20"/><line x1="14" y1="20" x2="17" y2="20"/></svg>',
	users:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
};

// ═══════════════════ Состояние ═══════════════════
const state = {
	branches: 30,
	reviewVolume: 'medium',
	sources: ['yandex', 'gis2', 'google'],
	modules: ['ai'],
	billing: 'monthly',
};

// ═══════════════════ Хелперы ═══════════════════
const fmt    = n => Math.round(n).toLocaleString('ru-RU');
const fmtRub = n => fmt(n) + ' ₽';
const $      = sel => document.querySelector(sel);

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
function calcFor(s) {
	const branches = Math.max(1, s.branches);
	const tier = getVolumeTier(branches);
	const reviewTier = CONFIG.reviewTiers.find(r => r.id === s.reviewVolume) || CONFIG.reviewTiers[0];

	// База × множитель за объём отзывов × (1 − скидка объёма отзывов) × (1 − скидка за количество филиалов)
	const perBranch = CONFIG.basePerBranch
		* reviewTier.mult * (1 - (reviewTier.discount || 0))
		* (1 - tier.discount);
	const baseMonthly = perBranch * branches;

	let sourcesMonthly = 0;
	const sourceLines = [];
	CONFIG.sources.forEach(src => {
		if (src.included || !s.sources.includes(src.id)) return;
		const cost = src.price * branches;
		sourcesMonthly += cost;
		sourceLines.push({ name: src.name, cost });
	});

	let modulesMonthly = 0;
	const moduleLines = [];
	CONFIG.modules.forEach(m => {
		if (!s.modules.includes(m.id)) return;
		const cost = m.type === 'perBranch' ? m.price * branches : m.price;
		modulesMonthly += cost;
		moduleLines.push({ name: m.name, cost, type: m.type });
	});

	const subtotal = baseMonthly + sourcesMonthly + modulesMonthly;
	const billingMult = s.billing === 'annual' ? (1 - CONFIG.annualDiscount) : 1;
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
const calc = () => calcFor(state);

// ═══════════════════ Анимация цены ═══════════════════
let lastPrice = 0;
function animatePrice(el, to) {
	const from = lastPrice;
	lastPrice = to;
	const dur = 380, start = performance.now();
	function frame(now) {
		const p = Math.min((now - start) / dur, 1);
		const eased = 1 - Math.pow(1 - p, 3);
		el.textContent = fmt(from + (to - from) * eased);
		if (p < 1) requestAnimationFrame(frame);
	}
	requestAnimationFrame(frame);
}

// ═══════════════════ Рендер: планы ═══════════════════
function renderPlans() {
	$('#plansGrid').innerHTML = CONFIG.plans.map(p => {
		const r = calcFor(p.state);
		return `
			<article class="plan-card${p.popular ? ' plan-card--popular' : ''}" data-plan="${p.id}">
				${p.popular ? '<span class="plan-card__badge">Популярный</span>' : ''}
				<div>
					<div class="eyebrow plan-card__eyebrow">${p.eyebrow}</div>
					<div class="plan-card__name">${p.name}</div>
					<div class="plan-card__desc">${p.desc}</div>
				</div>
				<div>
					<div class="plan-card__price">от <b>${fmtRub(r.monthlyTotal)}</b><small>/мес</small></div>
					<div class="plan-card__meta">
						<span>${p.state.branches} ${pluralBranch(p.state.branches)}</span>
						<span>подключение ${fmtRub(r.setup)}</span>
					</div>
				</div>
				<ul class="plan-card__list">
					${p.bullets.map(b => `<li>${ICONS.checkSm}<span>${b}</span></li>`).join('')}
				</ul>
				<button class="btn ${p.popular ? 'btn--primary' : 'btn--ghost'}" data-apply-plan="${p.id}">
					Открыть в калькуляторе ${ICONS.arrow}
				</button>
			</article>`;
	}).join('');

	$('#plansGrid').addEventListener('click', e => {
		const btn = e.target.closest('[data-apply-plan]');
		if (!btn) return;
		const plan = CONFIG.plans.find(p => p.id === btn.dataset.applyPlan);
		Object.assign(state, JSON.parse(JSON.stringify(plan.state)));
		render();
		document.getElementById('calculator').scrollIntoView({ behavior: 'smooth', block: 'start' });
	});
}

// ═══════════════════ Рендер: hero mini (фиксированный пример) ═══════════════════
function animateNumber(el, from, to, dur = 1200) {
	const start = performance.now();
	function frame(now) {
		const p = Math.min((now - start) / dur, 1);
		const eased = 1 - Math.pow(1 - p, 3);
		el.textContent = fmt(from + (to - from) * eased);
		if (p < 1) requestAnimationFrame(frame);
	}
	requestAnimationFrame(frame);
}

function renderHeroMini() {
	const sample = CONFIG.plans.find(p => p.id === 'business').state;
	const r = calcFor(sample);
	const priceEl = $('#heroPrice');
	priceEl.textContent = '0';
	$('#heroChip').textContent = r.tier.discount > 0
		? `−${Math.round(r.tier.discount * 100)}% за объём`
		: 'базовая цена';

	let played = false;
	const play = () => {
		if (played) return;
		played = true;
		animateNumber(priceEl, 0, r.monthlyTotal, 1200);
	};

	const heroEl = $('#heroMini');
	if ('IntersectionObserver' in window && heroEl) {
		const io = new IntersectionObserver(entries => {
			entries.forEach(e => { if (e.isIntersecting) { play(); io.disconnect(); } });
		}, { threshold: 0.3 });
		io.observe(heroEl);
		// fallback: если уже виден на загрузке — запустить с маленькой задержкой
		setTimeout(() => {
			const rect = heroEl.getBoundingClientRect();
			if (rect.top < window.innerHeight && rect.bottom > 0) play();
		}, 120);
	} else {
		play();
	}
}

// ═══════════════════ Рендер: контролы ═══════════════════
function renderReviewVolume() {
	$('#reviewVolume').innerHTML = CONFIG.reviewTiers.map(r => {
		let mult;
		if (r.mult === 1) {
			mult = 'базовая цена';
		} else {
			const m = r.mult % 1 === 0 ? r.mult.toFixed(0) : r.mult.toFixed(1);
			mult = `×${m}`;
			if (r.discount) mult += `<span class="optcard__discount">−${Math.round(r.discount * 100)}%</span>`;
		}
		return `
			<button class="optcard" data-review="${r.id}">
				<div class="optcard__label">${r.label}</div>
				<div class="optcard__sub">${r.sub}</div>
				<div class="optcard__mult">${mult}</div>
			</button>`;
	}).join('');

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
			? `+${m.price} ₽ / филиал`
			: `+${fmt(m.price)} ₽ / сеть`;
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

// ═══════════════════ Синхронизация контролов ═══════════════════
function syncAllControls() {
	const input = $('#branchesInput');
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

// ═══════════════════ Рендер сводки ═══════════════════
function render() {
	syncAllControls();
	const r = calc();

	animatePrice($('#priceMonthly'), r.monthlyTotal);
	$('#pricePerBranch').textContent = fmtRub(r.perBranchEffective) + '/мес';

	const badge = $('#volumeBadge');
	if (r.tier.discount > 0) {
		badge.hidden = false;
		badge.textContent = `−${Math.round(r.tier.discount * 100)}% за объём`;
	} else {
		badge.hidden = true;
	}

	const lines = [];
	lines.push({ name: 'Базовый тариф', note: `${r.branches} ${pluralBranch(r.branches)}`, val: r.baseMonthly });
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
	$('#priceYear').textContent  = fmtRub(r.yearlyTotal);

	const isAnnual = state.billing === 'annual';
	$('#priceFirst').textContent = fmtRub(r.setup + (isAnnual ? r.yearlyTotal : r.monthlyTotal));
	$('#firstNote').textContent  = isAnnual ? 'подключение + год вперёд' : 'подключение + первый месяц';

	const saveEl = $('#annualSave');
	if (isAnnual) {
		saveEl.className = 'summary__save is-on';
		saveEl.innerHTML = `${ICONS.checkSm}<span>Годовая оплата экономит вам <b>${fmtRub(r.annualSaving)}</b> в год</span>`;
	} else {
		saveEl.className = 'summary__save';
		saveEl.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg><span>При оплате за год сэкономите <b>${fmtRub(r.annualSaving)}</b></span>`;
	}

	renderVolumeHint(r);
}

// ═══════════════════ Контролы: филиалы и оплата ═══════════════════
function bindBranchControls() {
	const input = $('#branchesInput');
	const range = $('#branchesRange');

	const setBranches = (val, fromRange) => {
		let n = parseInt(val, 10);
		if (isNaN(n) || n < 1) n = 1;
		if (!fromRange && n > 5000) n = 5000;
		state.branches = n;
		render();
	};

	range.addEventListener('input', () => setBranches(range.value, true));
	input.addEventListener('input', () => setBranches(input.value, false));
	input.addEventListener('blur',  () => { input.value = state.branches; });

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

// ═══════════════════ Подсказка прогресса к скидке ═══════════════════
function renderVolumeHint(r) {
	const el = $('#volumeHint');
	if (!el) return;
	const tiers = CONFIG.volumeTiers;
	const next = tiers[tiers.indexOf(r.tier) + 1];

	if (!next) {
		el.className = 'volume-hint is-max';
		el.innerHTML = `<div class="volume-hint__text">Максимальная скидка <b>−${Math.round(r.tier.discount * 100)}%</b> за объём уже применена</div>`;
		return;
	}

	const need = next.min - r.branches;
	const pct = Math.min(100, Math.max(4, ((r.branches - r.tier.min) / (next.min - r.tier.min)) * 100));
	el.className = 'volume-hint';
	el.innerHTML = `
		<div class="volume-hint__track"><div class="volume-hint__fill" style="width:${pct}%"></div></div>
		<div class="volume-hint__text">Ещё <b>${need} ${pluralBranch(need)}</b> — и скидка вырастет до <b>−${Math.round(next.discount * 100)}%</b></div>`;
}

// ═══════════════════ Тень хедера при скролле ═══════════════════
function initHeaderScroll() {
	const header = $('#navHeader');
	if (!header) return;
	const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();
}

// ═══════════════════ Init ═══════════════════
renderPlans();
renderHeroMini();
renderReviewVolume();
renderSources();
renderModules();
bindBranchControls();
render();
initHeaderScroll();
