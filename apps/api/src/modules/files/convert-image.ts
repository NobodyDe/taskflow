import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';
import { rasterizeSvg } from './rasterize-svg';

const MAX_SIDE = 512;
// Um arquivo leve pode abrir em gigabytes de memória; uma foto de 48 MP ainda passa.
const MAX_PIXELS = 50_000_000;
// O sharp chama AVIF de "heif".
const ACCEPTED_FORMATS = ['png', 'jpeg', 'webp', 'gif', 'heif', 'tiff', 'svg'];

// 'error': o padrão recusa fotos de celular com desvios que todo visualizador ignora.
const open = (input: Buffer) =>
  sharp(input, { limitInputPixels: MAX_PIXELS, failOn: 'error' });

/**
 * Lê o conteúdo de verdade, sem confiar no tipo declarado, e devolve um WebP
 * pequeno. Gerar uma imagem nova descarta o EXIF (com o GPS) e o script de um SVG.
 */
export async function convertImage(input: Buffer): Promise<Buffer> {
  try {
    const { format } = await open(input).metadata();
    if (!ACCEPTED_FORMATS.includes(format)) {
      throw new Error(`Formato não aceito: ${format}`);
    }
    const picture =
      format === 'svg'
        ? await rasterizeSvg(input, MAX_SIDE, MAX_PIXELS)
        : input;
    return await open(picture)
      .autoOrient()
      .resize(MAX_SIDE, MAX_SIDE, { fit: 'inside', withoutEnlargement: true })
      .webp()
      .toBuffer();
  } catch {
    throw new BadRequestException('O arquivo não é uma imagem válida.');
  }
}
