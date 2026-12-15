import rss from '@astrojs/rss';
import { SITE } from '../../config';
import { archive, editionPath, issueKey, issueLabel } from './archive';
import type { Language } from './schema';

export async function digestFeed(lang: Language) {
	const editions = (await archive()).filter((d) => d.language === lang).slice(0, 30);
	return rss({
		title: 'Horizon · ' + (lang === 'zh' ? '每日资讯' : 'Daily Digest'),
		description: lang === 'zh' ? 'Horizon 每日精选资讯' : 'Daily news selected by Horizon',
		site: SITE.url + editionPath(lang),
		customData: lang === 'zh' ? '<language>zh-CN</language>' : '<language>en</language>',
		items: editions.map((d) => ({
			title: 'Horizon · ' + issueLabel(issueKey(d)),
			link: editionPath(lang, issueKey(d)),
			pubDate: new Date(d.date + 'T00:00:00+08:00'),
			description:
				d.items.map((i) => i.title).join(' · ') ||
				(lang === 'zh' ? '本期暂无精选资讯。' : 'No stories selected.'),
		})),
	});
}
