// 每次页面切换都从当前 DOM 和 URL 重建状态，博客列表的委托不会匹配这些控件。
function initDigest() {
	const shell = document
		.querySelector('[data-horizon] .news-card')
		?.closest<HTMLElement>('.page-shell');
	if (!shell || shell.dataset.horizonReady) return;
	shell.dataset.horizonReady = 'true';
	const digest = shell.querySelector<HTMLElement>('[data-horizon]')!;
	const all = (selector: string) => Array.from(shell.querySelectorAll<HTMLElement>(selector));
	const cards = all('.news-card').map((el) => ({
		el,
		tags: Array.from(
			el.querySelectorAll<HTMLElement>('[data-horizon-tag]'),
			(btn) => btn.dataset.horizonTag!,
		),
	}));
	const tags = new Set(cards.flatMap((card) => card.tags).sort((a, b) => a.localeCompare(b)));
	const params = new URLSearchParams(location.search);
	let source = params.get('source') ?? '';
	let score = Number(params.get('score'));
	if (!cards.some((c) => c.el.dataset.source === source)) source = '';
	if (!all('[data-horizon-score]').some((el) => Number(el.dataset.horizonScore) === score))
		score = 0;
	const selected = new Set(params.getAll('tag').filter((t) => tags.has(t)));
	const clear = digest.querySelector<HTMLButtonElement>('[data-horizon-clear]')!;
	const alternate = digest.querySelector<HTMLAnchorElement>('[data-other-ids]');
	const updateLanguageLink = () => {
		if (!alternate) return;
		const id = location.hash.slice('#news-'.length);
		alternate.hash =
			location.hash.startsWith('#news-') &&
			alternate.dataset.otherIds?.split(' ').includes(id)
				? location.hash
				: '';
	};
	updateLanguageLink();
	window.addEventListener('hashchange', updateLanguageLink);
	document.addEventListener(
		'astro:before-swap',
		() => window.removeEventListener('hashchange', updateLanguageLink),
		{ once: true },
	);

	const tagButton = (tag: string, remove = false) => {
		const button = document.createElement('button');
		button.type = 'button';
		button.dataset.horizonTag = tag;
		button.textContent = tag + (remove ? ' ×' : '');
		if (remove) button.setAttribute('aria-label', '移除标签 ' + tag);
		else button.className = 'tag-pill';
		return button;
	};
	for (const filters of all('.filters')) {
		filters.hidden = false;
		const search = filters.querySelector('input');
		const choices = filters.querySelector('.choices');
		if (!search || !choices) continue;
		choices.replaceChildren(...Array.from(tags, (t) => tagButton(t)));
		search.addEventListener('input', () => {
			for (const el of choices.querySelectorAll<HTMLElement>('button')) {
				el.hidden = !el.dataset
					.horizonTag!.toLowerCase()
					.includes(search.value.trim().toLowerCase());
			}
		});
	}

	function render(updateURL = false) {
		let count = 0;
		for (const { el, tags } of cards) {
			el.hidden =
				(!!source && el.dataset.source !== source) ||
				(score > 0 && Number(el.dataset.score ?? 0) < score) ||
				(selected.size > 0 && !tags.some((t) => selected.has(t)));
			if (!el.hidden) count++;
		}
		for (const group of all('[data-digest-group]')) {
			const n = group.querySelectorAll('.news-card:not([hidden])').length;
			group.hidden = !n;
			const heading = group.querySelector('h2')!;
			heading.querySelector('span')!.textContent = String(n);
			for (const link of all('#tocNav a, #mobileTocPanel a')) {
				if (link.getAttribute('href') !== '#' + heading.id) continue;
				link.closest('li')!.hidden = !n;
				link.textContent = heading.dataset.title + ' · ' + n;
			}
		}
		for (const el of all('.mobile-toc, .toc-nav, .toc-sidebar > .side-panel-title'))
			el.hidden = count === 0;
		const filtering = !!source || score > 0 || selected.size > 0;
		clear.hidden = !filtering;
		digest.querySelector('[data-results]')!.textContent = filtering
			? count + ' of ' + cards.length + ' selected'
			: count + ' selected';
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
			for (const key of ['source', 'score', 'tag']) url.searchParams.delete(key);
			if (source) url.searchParams.set('source', source);
			if (score) url.searchParams.set('score', String(score));
			for (const tag of selected) url.searchParams.append('tag', tag);
			url.hash = '';
			history.replaceState(history.state, '', url);
			updateLanguageLink();
		}
		document.dispatchEvent(new Event('horizon:filter'));
	}
	render();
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
				const icon = link.firstElementChild;
				if (!icon) return;
				link.textContent = 'Copied!';
				setTimeout(() => link.replaceChildren(icon), 1600);
			} catch {
				location.href = link.href;
			}
			return;
		}
		const button = e.target.closest('button');
		if (!button) return;
		const d = button.dataset;
		if (d.horizonMore !== undefined) {
			for (const el of button.parentElement!.querySelectorAll<HTMLElement>('[hidden]'))
				el.hidden = false;
			button.hidden = true;
			button.setAttribute('aria-expanded', 'true');
			return;
		}
		if (button === clear) {
			source = '';
			score = 0;
			selected.clear();
		} else if (d.horizonSource !== undefined) source = d.horizonSource;
		else if (d.horizonScore !== undefined) score = Number(d.horizonScore);
		else if (d.horizonTag !== undefined) {
			if (!selected.delete(d.horizonTag)) selected.add(d.horizonTag);
		} else return;
		render(true);
		if (button.closest('.news-card')) digest.scrollIntoView();
	});
}
document.addEventListener('astro:page-load', initDigest);
