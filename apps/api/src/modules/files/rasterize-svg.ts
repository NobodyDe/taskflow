import { execFile } from 'node:child_process';

const TIMEOUT_MS = 5000;
const MAX_OUTPUT_BYTES = 10 * 1024 * 1024;

// Roda fora do processo da API, com o caminho do sharp e os limites em argv.
const SCRIPT = `
const [sharpPath, side, pixels] = process.argv.slice(1);
const chunks = [];
process.stdin.on('data', (chunk) => chunks.push(chunk));
process.stdin.on('end', async () => {
  const size = Number(side);
  const png = await require(sharpPath)(Buffer.concat(chunks), {
    limitInputPixels: Number(pixels),
  })
    .resize(size, size, { fit: 'inside', withoutEnlargement: true })
    .png()
    .toBuffer();
  process.stdout.write(png);
});
`;

/**
 * SVG é um desenho a executar: poucos KB podem levar horas, e o sharp não sabe
 * interromper isso. Em outro processo, basta encerrá-lo sem prender a API.
 */
export function rasterizeSvg(
  svg: Buffer,
  maxSide: number,
  maxPixels: number,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const args = ['-e', SCRIPT, require.resolve('sharp')];
    const child = execFile(
      process.execPath,
      [...args, String(maxSide), String(maxPixels)],
      {
        encoding: 'buffer',
        timeout: TIMEOUT_MS,
        killSignal: 'SIGKILL',
        maxBuffer: MAX_OUTPUT_BYTES,
        windowsHide: true,
      },
      (error, png) =>
        error ? reject(new Error('SVG não pôde ser desenhado')) : resolve(png),
    );
    // O processo pode morrer antes de ler tudo; a falha já chega pelo callback.
    child.stdin?.on('error', () => {});
    child.stdin?.end(svg);
  });
}
