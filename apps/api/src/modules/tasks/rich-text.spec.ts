import type { RichTextDoc } from '@taskflow/contracts';
import { isRichTextDoc, richTextToText } from './rich-text';

const doc = (...content: unknown[]) => ({ type: 'doc', content });
const p = (...content: unknown[]) => ({ type: 'paragraph', content });
const text = (value: string, marks?: unknown[]) => ({
  type: 'text',
  text: value,
  marks,
});
const link = (href: unknown) =>
  doc(p(text('x', [{ type: 'link', attrs: { href } }])));

const complete = doc(
  { type: 'heading', attrs: { level: 1 }, content: [text('Meta')] },
  p(text('a', [{ type: 'bold' }]), text('b'), { type: 'hardBreak' }, text('c')),
  p(),
  {
    type: 'taskList',
    content: [
      {
        type: 'taskItem',
        attrs: { checked: true },
        content: [p(text('feito'))],
      },
    ],
  },
  {
    type: 'details',
    content: [
      { type: 'detailsSummary', content: [text('Título')] },
      { type: 'detailsContent', content: [p(text('dentro'))] },
    ],
  },
  {
    type: 'table',
    content: [
      {
        type: 'tableRow',
        content: [
          { type: 'tableCell', content: [p(text('A'))] },
          { type: 'tableCell', content: [p(text('B'))] },
        ],
      },
    ],
  },
);

describe('corpo formatado da tarefa', () => {
  it.each([complete, link('https://a.b'), link('mailto:a@b.c')])(
    'aceita blocos conhecidos e links seguros',
    (value) => expect(isRichTextDoc(value)).toBe(true),
  );

  it.each([
    'texto',
    {},
    p(),
    doc(null),
    doc({ type: 'video' }),
    doc({ type: 'paragraph', content: 'x' }),
    doc(p(text('x', [{ type: 'color' }]))),
    link('javascript:alert(1)'),
    link('/relativo'),
    link(undefined),
  ])('recusa %j', (value) => expect(isRichTextDoc(value)).toBe(false));

  it('extrai o texto puro, uma linha por bloco', () => {
    expect(richTextToText(complete as RichTextDoc)).toBe(
      'Meta\nab\nc\nfeito\nTítulo\ndentro\nA\nB',
    );
    expect(
      richTextToText(doc({ type: 'horizontalRule' }) as RichTextDoc),
    ).toBeNull();
  });
});
