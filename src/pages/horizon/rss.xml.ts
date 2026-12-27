import rss from '@astrojs/rss';
import { SITE } from '../../config';
import { archive, editionPath, issueKey, issueLabel } from '../../lib/horizon/archive';

export async function GET() {
	const editions = (await archive()).slice(0, 30);
	return rss({
		title: 'Horizon · 每日资讯',
		description: 'Horizon 每日精选资讯',
		site: SITE.url + editionPath(),
		customData: '<language>zh-CN</language>',
		items: editions.map((d) => {
			const time =
				d.edition === 'pm' ? '20:00:00' : d.edition === 'am' ? '08:00:00' : '00:00:00';
			return {
				title: 'Horizon · ' + issueLabel(issueKey(d)),
				link: editionPath(issueKey(d)),
				pubDate: new Date(`${d.date}T${time}+08:00`),
				description: d.items.map((i) => i.title).join(' · ') || '本期暂无精选资讯。',
			};
		}),
	});
}
