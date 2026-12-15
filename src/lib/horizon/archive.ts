import { getCollection } from 'astro:content';
import type { Digest, Language } from './schema';

// 日期版与早晚版共用相对路径作为版次键，例如 2026-12-15 或 2026-12-16/pm。
export function issueKey(d: Digest) {
	return d.date + (d.edition ? '/' + d.edition : '');
}

export function issueLabel(key: string) {
	const [date, edition] = key.split('/');
	return edition ? date + ' ' + edition.toUpperCase() : date;
}

export function editionPath(lang: Language, key?: string) {
	return '/horizon/' + (lang === 'en' ? 'en/' : '') + (key ? key + '/' : '');
}

export async function archive() {
	const entries = await getCollection('horizon');
	return entries.map((e) => e.data).sort((a, b) => issueKey(b).localeCompare(issueKey(a)));
}

export function groupsFor(edition: Digest) {
	const groups = new Map<string, Digest['items']>();
	for (const item of edition.items) {
		const key = item.section ?? item.profile;
		if (!groups.has(key)) groups.set(key, []);
		groups.get(key)!.push(item);
	}
	return Array.from(groups, ([profile, items]) => ({
		id: 'group-' + encodeURIComponent(profile),
		title: items[0].group,
		items,
	}));
}

const sources: Record<string, string> = {
	hackernews: 'Hacker News',
	rss: 'RSS',
	telegram: 'Telegram',
	reddit: 'Reddit',
	github: 'GitHub',
	twitter: 'X',
};
export const sourceLabel = (key: string) => (Object.hasOwn(sources, key) ? sources[key] : key);

export function pathsFor(editions: Digest[], language: Language) {
	const days = editions.filter((d) => d.language === language);
	const issues = days.map(issueKey);
	const translations = new Map(
		editions.filter((d) => d.language !== language).map((d) => [issueKey(d), d]),
	);
	return days.flatMap((edition, index) => {
		const other = translations.get(issues[index]);
		const props = {
			edition,
			issues,
			previous: issues[index + 1],
			next: issues[index - 1],
			other,
		};
		const prefix = language === 'en' ? 'en/' : '';
		const paths: { params: { edition?: string }; props: typeof props }[] = [
			{ params: { edition: prefix + issues[index] }, props },
		];
		// 最新页与永久页使用同一份日报，分享链接固定到日期。
		if (index === 0)
			paths.push({ params: { edition: language === 'en' ? 'en' : undefined }, props });
		return paths;
	});
}
