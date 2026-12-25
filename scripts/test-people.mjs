import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parse } from 'yaml';

// Run after npm run build, from the repository root.
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const members = await read('dist/people/members/index.html');
const profile = await read('dist/people/principal-investigator/index.html');
const main = (html) => html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
const people = parse(await read('src/data/people.yaml'));
for (const person of people) {
  assert.equal(main(members).includes(person.name), person.role !== 'pi', person.name);
}
assert.ok(!main(members).includes('class="pi"'));
assert.ok(main(profile).includes('Sangwoong Yoon'));
for (const id of ['research-interests', 'academic-and-professional-experience', 'education', 'honors-and-awards', 'research-visits', 'selected-invited-talks', 'teaching-and-tutorials', 'professional-service', 'publications']) {
  assert.ok(main(profile).includes(`id="${id}"`), `Missing CV section: ${id}`);
  assert.ok(main(profile).includes(`href="#${id}"`), `Missing section link: ${id}`);
}
assert.ok(!/\+82[-\s]?10[-\s]?\d{4}[-\s]?\d{4}/.test(main(profile)), 'Do not publish private mobile numbers');
assert.match(profile, /<svg[^>]+class="nav-chevron"[^>]+width="20"[^>]+height="20"/);
assert.ok((await read('dist/people/index.html')).includes('/people/members/'));
console.log('PASS: Members excludes PI and retains all other members and alumni');
console.log('PASS: PI profile has all CV sections and matching section links');
console.log('PASS: Larger SVG arrow, legacy redirect, and mobile-number privacy guard');
