// Write only files that are present, so staging never produces broken cards.
import { readdirSync, writeFileSync, readFileSync } from 'node:fs';
const dir = new URL('../../assets/films/', import.meta.url);
const files = new Set(readdirSync(dir));
const slugs = 'taskiap hal-intro hal-a-day-in-the-life hal-showcase core site path path-fmc today scope pack procs pulse rounds trace xtrud sprout taskiap-flagship taskiap-cinematic'.split(' ');
const inventory = Object.fromEntries(slugs.flatMap(slug => {
  const media = Object.fromEntries(Object.entries({ video: 'mp4', animation: 'html', poster: 'webp' }).flatMap(([key, ext]) =>
    files.has(slug + '.' + ext) ? [[key, key==='poster' ? 'data:image/webp;base64,' + readFileSync(new URL(slug+'.'+ext, dir)).toString('base64') : slug + '.' + ext]] : []));
  return media.video || media.animation ? [[slug, media]] : [];
}));
writeFileSync(new URL('manifest.json', dir), JSON.stringify(inventory, null, 2) + '\n');
console.log(Object.keys(inventory).length + ' film entries');
