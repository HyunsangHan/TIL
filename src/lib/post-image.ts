import sharp from 'sharp';
import { site } from '../config';
import { ui, type Locale } from './i18n';

const width = 1200;
const height = 630;
const margin = 80;

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Draws text with the blog's font. `size` is in pixels. */
async function drawText(text: string, weight: 'Bold' | 'Medium', size: number, color: string) {
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}">${escape(text)}</span>`,
      font: `Pretendard ${weight} ${size}`,
      fontfile: `node_modules/pretendard/dist/public/static/Pretendard-${weight}.otf`,
      width: width - margin * 2,
      // One point is one pixel at 72 dots per inch.
      dpi: 72,
      spacing: Math.round(size * 0.2),
      wrap: 'word-char',
      rgba: true,
    },
  }).png().toBuffer({ resolveWithObject: true });
  return { input: data, width: info.width, height: info.height };
}

/** The title in the largest size that leaves room for the rest. */
async function drawTitle(title: string) {
  for (const size of [76, 64, 54]) {
    const drawn = await drawText(title, 'Bold', size, '#222222');
    if (drawn.height <= 300) return drawn;
  }
  return drawText(title, 'Bold', 44, '#222222');
}

/** The image shown when a post is shared: its category and title, and the blog's name. */
export async function postImage(title: string, category: string, locale: Locale): Promise<Buffer> {
  const photoSize = 72;
  const circle = `<svg width="${photoSize}" height="${photoSize}"><circle cx="50%" cy="50%" r="50%"/></svg>`;
  const [label, heading, blog, photo] = await Promise.all([
    drawText(category.trim(), 'Bold', 32, '#a85b00'),
    drawTitle(title),
    drawText(ui[locale].siteTitle, 'Medium', 32, '#555555'),
    sharp(`public${site.author.photo}`).resize(photoSize, photoSize)
      .composite([{ input: Buffer.from(circle), blend: 'dest-in' }]).png().toBuffer(),
  ]);
  const photoTop = height - margin - photoSize;
  return sharp({ create: { width, height, channels: 3, background: '#ffffff' } })
    .composite([
      { input: { create: { width, height: 14, channels: 3, background: '#f7a046' } }, left: 0, top: 0 },
      { input: label.input, left: margin, top: margin },
      { input: heading.input, left: margin, top: margin + 64 },
      { input: photo, left: margin, top: photoTop },
      { input: blog.input, left: margin + photoSize + 22, top: photoTop + Math.round((photoSize - blog.height) / 2) },
    ])
    .png({ palette: true })
    .toBuffer();
}
