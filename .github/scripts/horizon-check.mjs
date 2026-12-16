import { appendFileSync, readFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';

const windows = new Map([
	['21 23 * * *', ['am', '07:21']],
	['51 23 * * *', ['am', '07:51']],
	['21 11 * * *', ['pm', '19:21']],
	['51 11 * * *', ['pm', '19:51']],
]);

export function target(cron, now) {
	const [day, time] = new Date(now.getTime() + 8 * 3600000).toISOString().split('T');
	if (cron === 'manual') {
		if (time < '06:36')
			return new Date(now.getTime() - 16 * 3600000).toISOString().slice(0, 10) + '/pm';
		return day + (time < '18:36' ? '/am' : '/pm');
	}
	const [slot, start] = windows.get(cron);
	if (time < start || (slot === 'am' && time >= '18:36')) return;
	return day + '/' + slot;
}

export function needsBuild(issue, html) {
	if (html === null) return true;
	const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
	if (!canonical) throw new Error('Missing Horizon canonical');
	const path = new URL(canonical).pathname;
	if (!/^\/horizon\/(?:\d{4}-\d{2}-\d{2}\/(?:[ap]m\/)?)?$/.test(path))
		throw new Error('Unexpected canonical: ' + canonical);
	return path.slice('/horizon/'.length).replace(/\/$/, '') < issue;
}
async function page() {
	const url = 'https://rito-492.github.io/horizon/';
	for (let attempt = 1; ; attempt++) {
		try {
			const response = await fetch(url + '?check=' + Date.now(), {
				signal: AbortSignal.timeout(15000),
			});
			if (response.status === 404) return null;
			if (!response.ok) throw new Error(url + ' returned ' + response.status);
			return response.text();
		} catch (error) {
			if (attempt >= 3) throw error;
			await delay(3000);
		}
	}
}

if (import.meta.main) {
	const issue = target(process.env.CRON, new Date());
	if (!issue) console.log('Expired check. Skipping.');
	else {
		const { entries } = JSON.parse(readFileSync('_horizon/digests/index.json', 'utf8'));
		const ready = entries.some(
			(e) => e.date + '/' + e.edition === issue && e.language === 'zh',
		);
		if (!ready) {
			if (!process.env.CRON.startsWith('21 '))
				throw new Error('Chinese archive still missing: ' + issue);
			console.log('Waiting for archive: ' + issue);
		} else if (needsBuild(issue, await page())) {
			console.log('Blog is behind ' + issue);
			appendFileSync(process.env.GITHUB_OUTPUT, 'issue=' + issue + '\n');
		} else console.log('Blog already up to date: ' + issue);
	}
}
