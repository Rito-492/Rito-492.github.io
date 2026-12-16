import { getCollection } from 'astro:content';
import type { Digest } from './schema';

// 日期版与早晚版共用相对路径作为版次键，例如 2026-12-15 或 2026-12-16/pm。
export function issueKey(d: Digest) {
	return d.date + (d.edition ? '/' + d.edition : '');
}

export function issueLabel(key: string) {
	const [date, edition] = key.split('/');
	return edition ? date + ' ' + edition.toUpperCase() : date;
}

export function editionPath(key?: string) {
	return '/horizon/' + (key ? key + '/' : '');
}

export async function archive() {
	const entries = await getCollection('horizon');
	return entries.map((e) => e.data).sort((a, b) => issueKey(b).localeCompare(issueKey(a)));
}

export function groupsFor(edition: Digest) {
	const groups = new Map<string, Digest['items']>();
	for (const item of edition.items) {
		const key = item.section || item.profile;
		if (!groups.has(key)) groups.set(key, []);
		groups.get(key)!.push(item);
	}
	return Array.from(groups, ([profile, items]) => ({
		alert: profile === 'arch',
		id: 'group-' + encodeURIComponent(profile),
		title: items[0].group || (profile === 'arch' ? 'Arch 手动干预' : profile),
		items,
	})).sort((a, b) => Number(b.alert) - Number(a.alert));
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
