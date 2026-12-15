import { getCollection } from 'astro:content';
import type { Digest, Language } from './schema';

export function editionPath(lang: Language, date?: string) {
	return '/horizon/' + (lang === 'en' ? 'en/' : '') + (date ? date + '/' : '');
}

export async function archive() {
	const entries = await getCollection('horizon');
	return entries.map((e) => e.data).sort((a, b) => b.date.localeCompare(a.date));
}

export function groupsFor(edition: Digest) {
	const groups = new Map<string, Digest['items']>();
	for (const item of edition.items) {
		if (!groups.has(item.profile)) groups.set(item.profile, []);
		groups.get(item.profile)!.push(item);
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
	return days.flatMap((edition, index) => {
		const other = editions.find((d) => d.date === edition.date && d.language !== language);
		const props = {
			edition,
			previous: days[index + 1]?.date,
			next: days[index - 1]?.date,
			other,
		};
		const prefix = language === 'en' ? 'en/' : '';
		const paths: { params: { edition?: string }; props: typeof props }[] = [
			{ params: { edition: prefix + edition.date }, props },
		];
		// 最新页与永久页使用同一份日报，分享链接固定到日期。
		if (index === 0)
			paths.push({ params: { edition: language === 'en' ? 'en' : undefined }, props });
		return paths;
	});
}
