// 每次页面切换都从当前 DOM 和 URL 重建状态，博客列表的委托不会匹配这些控件。
function initDigest() {
	const shell = document
		.querySelector('[data-horizon] .news-card')
		?.closest<HTMLElement>('.page-shell');
	if (!shell || shell.dataset.horizonReady) return;
	shell.dataset.horizonReady = 'true';
	const digest = shell.querySelector<HTMLElement>('[data-horizon]')!;
	const all = (selector: string) => Array.from(shell.querySelectorAll<HTMLElement>(selector));
	const cards = all('.news-card').map((el) => {
		const row = el.querySelector<HTMLElement>('[data-tags]');
		const tags: string[] = row ? JSON.parse(row.dataset.tags!) : [];
		return { el, tags, row };
	});
	const header = document.querySelector<HTMLElement>('body > header');
	const stats = digest.querySelector<HTMLElement>('.stats');
	const sentinel = digest.querySelector<HTMLElement>('.stats-sentinel');
	let headerHeight = header?.getBoundingClientRect().height ?? 0;
	let sentinelObserver: IntersectionObserver | null = null;
	const observeSentinel = () => {
		sentinelObserver?.disconnect();
		if (!stats || !sentinel || !('IntersectionObserver' in window)) return;
		const topOffset = Math.ceil(headerHeight);
		sentinelObserver = new IntersectionObserver(
			([entry]) => {
				if (!entry) return;
				const stuck =
					getComputedStyle(stats).position === 'sticky' &&
					!entry.isIntersecting &&
					entry.boundingClientRect.top <= headerHeight + 2;
				stats.dataset.stuck = String(stuck);
			},
			{ rootMargin: `-${topOffset}px 0px 0px 0px`, threshold: 0 },
		);
		sentinelObserver.observe(sentinel);
	};
	const layout = new ResizeObserver(([entry]) => {
		const nextHeight = entry.target.getBoundingClientRect().height;
		headerHeight = nextHeight;
		digest.style.setProperty('--digest-header', nextHeight + 'px');
		observeSentinel();
	});
	if (header) layout.observe(header);
	observeSentinel();
	document.addEventListener(
		'astro:before-swap',
		() => {
			layout.disconnect();
			sentinelObserver?.disconnect();
		},
		{ once: true },
	);
	const tags = new Set(cards.flatMap((card) => card.tags).sort((a, b) => a.localeCompare(b)));
	const params = new URLSearchParams(location.search);
	let reading = params.get('reading') ?? '';
	if (!cards.some((c) => c.el.dataset.reading === reading)) reading = '';
	let source = params.get('source') ?? '';
	let score = Number(params.get('score'));
	if (!cards.some((c) => c.el.dataset.source === source)) source = '';
	if (!all('[data-horizon-score]').some((el) => Number(el.dataset.horizonScore) === score))
		score = 0;
	const selected = new Set(params.getAll('tag').filter((t) => tags.has(t)));
	const clear = digest.querySelector<HTMLButtonElement>('[data-horizon-clear]')!;
	const toggle = digest.querySelector<HTMLButtonElement>('[data-filters-toggle]')!;
	const panel = digest.querySelector<HTMLElement>('#digest-filters')!;
	toggle.hidden = false;
	function setFiltersOpen(open: boolean) {
		toggle.setAttribute('aria-expanded', String(open));
		panel.hidden = !open;
		if (open && panel.getBoundingClientRect().top < toggle.getBoundingClientRect().bottom)
			digest.scrollIntoView();
		document.dispatchEvent(new Event('horizon:filter'));
	}
	toggle.addEventListener('click', () => setFiltersOpen(panel.hidden));
	panel.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') {
			setFiltersOpen(false);
			toggle.focus();
		}
	});
	const tagButton = (tag: string, remove = false) => {
		const button = document.createElement('button');
		button.type = 'button';
		button.dataset.horizonTag = tag;
		button.textContent = tag + (remove ? ' ×' : '');
		if (remove) button.setAttribute('aria-label', '移除标签 ' + tag);
		else {
			button.className = 'tag-pill';
			button.classList.toggle('active', selected.has(tag));
			button.setAttribute('aria-pressed', String(selected.has(tag)));
		}
		return button;
	};
	// toggle 不冒泡，在内容区捕获。只为展开的资讯创建标签按钮。
	digest.addEventListener(
		'toggle',
		(event) => {
			const details = event.target;
			if (!(details instanceof HTMLDetailsElement)) return;
			const card = cards.find(({ el }) => el === details.parentElement);
			if (!card?.row) return;
			if (details.open) card.row.replaceChildren(...card.tags.map((tag) => tagButton(tag)));
			else card.row.replaceChildren();
		},
		true,
	);
	for (const filters of all('.filters, .reading')) {
		filters.hidden = false;
		const search = filters.querySelector('input');
		const choices = filters.querySelector('.choices');
		if (!search || !choices) continue;
		// 标签库只在用户打开时生成，收起时释放节点。
		const details = search.closest('details')!;
		details.addEventListener('toggle', () => {
			if (!details.open) {
				choices.replaceChildren();
				search.value = '';
				return;
			}
			choices.replaceChildren(...Array.from(tags, (t) => tagButton(t)));
		});
		search.addEventListener('input', () => {
			for (const el of choices.querySelectorAll<HTMLElement>('button')) {
				el.hidden = !el.dataset
					.horizonTag!.toLowerCase()
					.includes(search.value.trim().toLowerCase());
			}
		});
	}

	function render(updateURL = false) {
		// 来源计数保留评分和标签条件，便于切换来源前预览结果。
		const bySource = new Map<string, number>();
		const byReading = new Map<string, number>();
		let count = 0;
		for (const { el, tags } of cards) {
			const matchesOther =
				(!score || Number(el.dataset.score ?? 0) >= score) &&
				(!selected.size || tags.some((t) => selected.has(t)));
			const matchesSource = !source || el.dataset.source === source;
			if (matchesOther && matchesSource) {
				byReading.set('', (byReading.get('') ?? 0) + 1);
				const tier = el.dataset.reading;
				if (tier) byReading.set(tier, (byReading.get(tier) ?? 0) + 1);
			}
			const match = matchesOther && (!reading || el.dataset.reading === reading);
			el.hidden = !match || !matchesSource;
			if (!el.hidden) count++;
			if (!match) continue;
			const key = el.dataset.source!;
			bySource.set(key, (bySource.get(key) ?? 0) + 1);
			bySource.set('', (bySource.get('') ?? 0) + 1);
		}
		const tocLinks = all('#tocNav a, #mobileTocPanel a');
		for (const group of all('[data-digest-group]')) {
			const n = group.querySelectorAll('.news-card:not([hidden])').length;
			group.hidden = !n;
			const heading = group.querySelector('h2')!;
			heading.querySelector('span')!.textContent = String(n);
			for (const link of tocLinks) {
				if (link.getAttribute('href') !== '#' + heading.id) continue;
				link.closest('li')!.hidden = !n;
				const total = link.querySelector('.toc-count');
				if (total) total.textContent = String(n);
				else link.textContent = heading.dataset.title + ' · ' + n;
			}
		}
		for (const el of all('.mobile-toc, .toc-nav, .toc-sidebar > .side-panel-title'))
			el.hidden = count === 0;
		const alert = digest.querySelector<HTMLElement>('[data-alert-link]');
		if (alert) alert.hidden = !digest.querySelector('.notice[hidden]');
		for (const button of all('[data-horizon-reading]')) {
			const tier = button.dataset.horizonReading!;
			button.querySelector('span')!.textContent = String(byReading.get(tier) ?? 0);
			button.classList.toggle('active', reading === tier);
			button.setAttribute('aria-pressed', String(reading === tier));
		}
		const activeCount = Number(!!source) + Number(score > 0) + selected.size;
		const filtering = activeCount > 0 || !!reading;
		toggle.querySelector('[data-filter-count]')!.textContent = activeCount
			? String(activeCount)
			: '';
		for (const button of all('[data-horizon-source]'))
			button.querySelector('span')!.textContent = String(
				bySource.get(button.dataset.horizonSource!) ?? 0,
			);
		clear.hidden = !filtering;
		digest.querySelector('[data-results]')!.textContent = filtering
			? count + ' of ' + cards.length
			: count + ' stories';
		digest.querySelector<HTMLElement>('[data-no-results]')!.hidden = count > 0;
		digest
			.querySelector('[data-selected]')!
			.replaceChildren(...Array.from(selected, (t) => tagButton(t, true)));
		for (const el of all('[data-horizon-source], [data-horizon-score], [data-horizon-tag]')) {
			const d = el.dataset;
			const active =
				d.horizonTag !== undefined
					? selected.has(d.horizonTag)
					: d.horizonScore !== undefined
						? Number(d.horizonScore) === score
						: d.horizonSource === source;
			el.classList.toggle('active', active);
			el.setAttribute('aria-pressed', String(active));
		}
		if (updateURL) {
			const url = new URL(location.href);
			for (const key of ['reading', 'source', 'score', 'tag']) url.searchParams.delete(key);
			if (reading) url.searchParams.set('reading', reading);
			if (source) url.searchParams.set('source', source);
			if (score) url.searchParams.set('score', String(score));
			for (const tag of selected) url.searchParams.append('tag', tag);
			url.hash = '';
			history.replaceState(history.state, '', url);
		}
		document.dispatchEvent(new Event('horizon:filter'));
	}
	function resetFilters() {
		reading = '';
		source = '';
		score = 0;
		selected.clear();
	}
	// 带筛选参数的永久链接也必须能看到目标新闻。
	const target = cards.find((c) => '#' + c.el.id === location.hash)?.el;
	render();
	if (target) {
		if (target.hidden) {
			resetFilters();
			render(true);
			history.replaceState(history.state, '', '#' + target.id);
		}
		target.querySelector('details')!.open = true;
		target.scrollIntoView({ behavior: 'instant' });
	}
	shell.addEventListener('click', async (e) => {
		if (!(e.target instanceof Element)) return;
		const link = e.target.closest<HTMLAnchorElement>('.permalink');
		if (link && navigator.clipboard && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
			e.preventDefault();
			try {
				const url = new URL(
					document.querySelector<HTMLLinkElement>('link[rel=canonical]')!.href,
				);
				url.hash = link.hash;
				await navigator.clipboard.writeText(url.href);
				link.textContent = 'Copied!';
				setTimeout(() => (link.textContent = 'Copy link'), 1600);
			} catch {
				location.href = link.href;
			}
			return;
		}
		if (e.target.closest('[data-alert-link]')) {
			resetFilters();
			render(true);
			return;
		}
		const button = e.target.closest('button');
		if (!button) return;
		const d = button.dataset;
		if (button === clear) resetFilters();
		else if (d.horizonReading !== undefined) reading = d.horizonReading;
		else if (d.horizonSource !== undefined) source = d.horizonSource;
		else if (d.horizonScore !== undefined) score = Number(d.horizonScore);
		else if (d.horizonTag !== undefined) {
			if (!selected.delete(d.horizonTag)) selected.add(d.horizonTag);
		} else return;
		render(true);
		if (
			button.closest('.news-card') ||
			(button.closest('.side-panel') && digest.getBoundingClientRect().top < 0)
		) {
			setFiltersOpen(false);
			digest.scrollIntoView();
		}
	});
}
document.addEventListener('astro:page-load', initDigest);
