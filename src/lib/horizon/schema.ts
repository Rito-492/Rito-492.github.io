import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'astro/zod';

const date = z.iso.date();
const edition = z.enum(['am', 'pm']).optional();
const language = z.enum(['zh', 'en']);
const link = z
	.httpUrl()
	.refine((value) => {
		const url = new URL(value);
		return !url.username && !url.password;
	})
	.nullable();

const item = z.object({
	id: z.string().regex(/^[\w-]+$/),
	anchor: z.string(),
	profile: z.string().min(1),
	section: z.string().min(1).optional(),
	group: z.string().min(1),
	title: z.string().min(1),
	score: z.number().min(0).max(10).nullable(),
	category: z.string().nullable(),
	tags: z.array(z.string()),
	source_type: z.string().min(1),
	source: z.string(),
	published_at: z.iso.datetime({ offset: true }),
	url: link,
	discussion_url: link,
	summary: z.string(),
	sections: z.array(z.object({ title: z.string(), content: z.string() })),
	references: z.array(z.object({ title: z.string(), url: link })),
});

export const digestSchema = z
	.object({
		schema_version: z.literal(1),
		date,
		edition,
		language,
		total: z.number().int().nonnegative(),
		selected: z.number().int().nonnegative(),
		items: z.array(item),
	})
	.refine((d) => d.selected === d.items.length, 'Incorrect selected count')
	.refine((d) => new Set(d.items.map((i) => i.id)).size === d.items.length, 'Duplicate news ID');

export type Digest = z.infer<typeof digestSchema>;
export type Language = Digest['language'];

const indexSchema = z.object({
	schema_version: z.literal(1),
	entries: z.array(z.object({ date, edition, language, path: z.string() })).min(1),
});

// 只读取索引指定的版次。CI 在缓存前使用同一套校验，不能混用两次检出的数据。
export function readArchive(root: string) {
	const read = (path: string) => JSON.parse(readFileSync(join(root, path), 'utf8'));
	const index = indexSchema.parse(read('index.json'));
	const editions: Record<string, Digest> = {};
	for (const { date, edition, language, path } of index.entries) {
		const key = date + (edition ? '-' + edition : '') + '.' + language;
		const expected = date.slice(0, 4) + '/' + date.slice(5, 7) + '/' + key + '.json';
		if (path !== expected || key in editions) throw new Error('Invalid Horizon entry: ' + path);
		const digest = digestSchema.parse(read(path));
		if (digest.date !== date || digest.edition !== edition || digest.language !== language)
			throw new Error('Mismatched Horizon edition: ' + path);
		editions[key] = digest;
	}
	return editions;
}
