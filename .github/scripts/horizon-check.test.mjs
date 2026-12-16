import { test } from 'node:test';
import assert from 'node:assert/strict';
import { needsBuild, target } from './horizon-check.mjs';

test('Shanghai date and expired schedules', () => {
	assert.equal(target('21 23 * * *', new Date('2026-12-15T23:21Z')), '2026-12-16/am');
	assert.equal(target('51 11 * * *', new Date('2026-12-16T11:51Z')), '2026-12-16/pm');
	assert.equal(target('51 23 * * *', new Date('2026-12-16T11:51Z')), undefined);
	assert.equal(target('21 11 * * *', new Date('2026-12-16T16:00Z')), undefined);
});

test('Manual checks target the most recent due edition', () => {
	assert.equal(target('manual', new Date('2026-12-15T22:35Z')), '2026-12-15/pm');
	assert.equal(target('manual', new Date('2026-12-15T22:36Z')), '2026-12-16/am');
	assert.equal(target('manual', new Date('2026-12-16T10:36Z')), '2026-12-16/pm');
	assert.equal(needsBuild('2026-12-16/am', null), true);
});

test('Only the published Chinese edition determines whether the blog needs rebuilding', () => {
	const page = '<link rel="canonical" href="https://rito-492.github.io/horizon/2026-12-16/am/">';
	assert.equal(needsBuild('2026-12-16/am', page), false);
	assert.equal(needsBuild('2026-12-15/pm', page), false);
	assert.equal(needsBuild('2026-12-16/pm', page), true);
	assert.throws(() => needsBuild('2026-12-16/am', ''));
	assert.throws(() => needsBuild('2026-12-16/am', page.replace('horizon/', 'horizon/en/')));
});
