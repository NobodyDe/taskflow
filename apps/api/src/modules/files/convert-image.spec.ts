import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';
import { convertImage } from './convert-image';

const picture = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: '#f97316' } });
const svg = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><script>alert(1)</script><rect width="40" height="40"/></svg>',
);

describe('convertImage', () => {
  it.each([
    ['PNG', () => picture(20, 20).png().toBuffer()],
    ['JPEG', () => picture(20, 20).jpeg().toBuffer()],
    ['WebP', () => picture(20, 20).webp().toBuffer()],
    ['GIF', () => picture(20, 20).gif().toBuffer()],
    ['AVIF', () => picture(20, 20).avif().toBuffer()],
    ['TIFF', () => picture(20, 20).tiff().toBuffer()],
    ['SVG', () => Promise.resolve(svg)],
  ])('transforma %s em WebP', async (_format, create) => {
    const output = await convertImage(await create());
    expect((await sharp(output).metadata()).format).toBe('webp');
  });

  it.each([
    ['reduz sem distorcer', [1000, 500], [512, 256]],
    ['não amplia', [100, 50], [100, 50]],
  ])('%s', async (_case, [width, height], [outWidth, outHeight]) => {
    const input = await picture(width, height).png().toBuffer();
    expect(await sharp(await convertImage(input)).metadata()).toMatchObject({
      width: outWidth,
      height: outHeight,
    });
  });

  it('põe a foto do celular em pé e descarta o EXIF, onde fica o GPS', async () => {
    const input = await picture(200, 100)
      .jpeg()
      .withExif({ IFD3: { GPSLatitudeRef: 'S', GPSLongitudeRef: 'W' } })
      .withMetadata({ orientation: 6 })
      .toBuffer();
    expect((await sharp(input).metadata()).exif).toBeDefined();

    const metadata = await sharp(await convertImage(input)).metadata();
    expect(metadata).toMatchObject({ width: 100, height: 200 });
    expect(metadata.exif).toBeUndefined();
  });

  it('recusa o que não é imagem', async () => {
    const png = await picture(300, 300).png().toBuffer();
    for (const invalid of [
      Buffer.from('não sou imagem'),
      png.subarray(0, png.length / 2),
      Buffer.alloc(0),
    ]) {
      await expect(convertImage(invalid)).rejects.toThrow(BadRequestException);
    }
  });

  it('aceita o JPEG fora do padrão que algumas câmeras de celular geram', async () => {
    const jpeg = await picture(40, 40).jpeg().toBuffer();
    const scan = jpeg.indexOf(Buffer.from([0xff, 0xda]));
    const spectralEnd = scan + 4 + 1 + 2 * jpeg[scan + 4] + 1;
    expect(jpeg[spectralEnd]).toBe(63);
    jpeg[spectralEnd] = 0;
    const output = await convertImage(jpeg);
    expect((await sharp(output).metadata()).format).toBe('webp');
  });

  it('desiste de um SVG pequeno que levaria tempo demais para desenhar', async () => {
    const noise = '<feTurbulence baseFrequency="0.9" numOctaves="9"/>'.repeat(
      400,
    );
    const input = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="2000"><filter id="f">${noise}</filter><rect width="2000" height="2000" filter="url(#f)"/></svg>`,
    );
    const start = Date.now();
    await expect(convertImage(input)).rejects.toThrow(BadRequestException);
    expect(Date.now() - start).toBeLessThan(10_000);
  }, 20_000);

  it('recusa imagem com pixels demais, mesmo que o arquivo seja leve', async () => {
    const input = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10000" height="6000"/>',
    );
    await expect(convertImage(input)).rejects.toThrow(BadRequestException);
  });
});
