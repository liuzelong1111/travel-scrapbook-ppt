// Prepare a deck asset from a photograph and a bundled torn-paper silhouette.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const usage = 'Usage: node scripts/frame-photo.mjs INPUT OUTPUT.png ' +
  '[--width 720] [--height 460] [--rim 12] [--mask all-sides|corner] ' +
  '[--focus center|north|south|east|west|northeast|northwest|southeast|southwest]';
const defaults = { '--width': '720', '--height': '460', '--rim': '12',
  '--mask': 'all-sides', '--focus': 'center' };
const directions = new Set(['center', 'north', 'south', 'east', 'west', 'northeast',
  'northwest', 'southeast', 'southwest']);
const variants = new Set(['all-sides', 'corner']);

function parse(args) {
  const [source, destination, ...options] = args;
  if (!source || !destination || options.length % 2) throw new Error(usage);
  const flags = { ...defaults };
  for (let i = 0; i < options.length; i += 2) {
    const option = options[i];
    if (!Object.hasOwn(defaults, option)) throw new Error('Unknown option: ' + option);
    flags[option] = options[i + 1];
  }

  const input = resolve(source);
  const output = resolve(destination);
  const width = Number(flags['--width']);
  const height = Number(flags['--height']);
  const rim = Number(flags['--rim']);
  const mask = flags['--mask'];
  const focus = flags['--focus'].toLowerCase();
  if (input === output || extname(output).toLowerCase() !== '.png') {
    throw new Error('Choose a separate .png output file.');
  }
  if (![width, height, rim].every(Number.isInteger) || width < 120 || height < 120 ||
      width > 3000 || height > 3000 || rim < 2 || rim > Math.min(width, height) / 10) {
    throw new Error('Set width and height within 120–3000 px. Set rim to at least 2 pixels and at most 10% of the shorter side.');
  }
  if (!variants.has(mask) || !directions.has(focus)) throw new Error(usage);
  return { input, output, width, height, rim, mask, focus };
}

function framePhoto({ input, output, width, height, rim, mask, focus }) {
  const maskFile = fileURLToPath(new URL('../assets/paper/mask-' + mask + '.png', import.meta.url));
  const scratch = mkdtempSync(join(tmpdir(), 'travel-scrapbook-'));
  const alpha = join(scratch, 'alpha.png');
  const interior = join(scratch, 'interior.png');
  const paper = join(scratch, 'paper.png');
  const photo = join(scratch, 'photo.png');
  const size = width + 'x' + height;
  const padding = rim + 2;
  const magick = (...args) => execFileSync('magick', args, { stdio: ['ignore', 'ignore', 'pipe'] });
  try {
    magick(maskFile, '-alpha', 'extract', '-threshold', '53%', '-trim', '+repage',
      '-resize', size + '!', alpha);
    magick(alpha, '-bordercolor', 'black', '-border', String(padding),
      '-morphology', 'Erode', 'Disk:' + rim, '-shave', padding + 'x' + padding, interior);
    magick('-size', size, 'xc:#fffcf1', alpha, '-alpha', 'off',
      '-compose', 'CopyOpacity', '-composite', paper);
    magick(input, '-auto-orient', '-colorspace', 'sRGB', '-resize', size + '^',
      '-gravity', focus, '-extent', size, interior, '-alpha', 'off',
      '-compose', 'CopyOpacity', '-composite', photo);
    magick(paper, photo, '-compose', 'Over', '-composite', '(', '+clone',
      '-background', '#312217', '-shadow', '42x4+3+5', ')', '+swap',
      '-background', 'none', '-layers', 'merge', '+repage', '-strip', output);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

if (process.argv.slice(2).includes('--help')) {
  console.log(usage);
} else {
  try {
    framePhoto(parse(process.argv.slice(2)));
  } catch (error) {
    const details = error.stderr?.toString().trim();
    console.error(details || (error.code === 'ENOENT' ? 'Install ImageMagick 7 and add magick to PATH.' : error.message));
    process.exitCode = 1;
  }
}
