import {
  isSafeHref,
  RICH_TEXT_MARKS,
  RICH_TEXT_NODES,
  type RichTextDoc,
  type RichTextNode,
} from '@taskflow/contracts';
import { ValidateBy, type ValidationOptions } from 'class-validator';

type Unknown = Record<string, unknown>;

const NODES: ReadonlySet<unknown> = new Set(RICH_TEXT_NODES);
const MARKS: ReadonlySet<unknown> = new Set(RICH_TEXT_MARKS);

function isObject(value: unknown): value is Unknown {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isListOf(value: unknown, isValid: (item: unknown) => boolean) {
  return value === undefined || (Array.isArray(value) && value.every(isValid));
}

function isMark(mark: unknown) {
  if (!isObject(mark) || !MARKS.has(mark.type)) return false;
  if (mark.type !== 'link') return true;
  const href = isObject(mark.attrs) && mark.attrs.href;
  return typeof href === 'string' && isSafeHref(href);
}

// Uma célula gigante travaria o navegador de quem abrisse a tarefa.
function isCellSpan(span: unknown) {
  return (
    span === undefined ||
    (Number.isInteger(span) && Number(span) >= 1 && Number(span) <= 100)
  );
}

function isNode(node: unknown): boolean {
  if (!isObject(node) || !NODES.has(node.type)) return false;
  if (node.type === 'text' && !(typeof node.text === 'string' && node.text))
    return false;
  if (
    isObject(node.attrs) &&
    !(isCellSpan(node.attrs.colspan) && isCellSpan(node.attrs.rowspan))
  )
    return false;
  return isListOf(node.marks, isMark) && isListOf(node.content, isNode);
}

export function isRichTextDoc(value: unknown): value is RichTextDoc {
  return isObject(value) && value.type === 'doc' && isNode(value);
}

export function IsRichTextDoc(options?: ValidationOptions) {
  return ValidateBy(
    {
      name: 'isRichTextDoc',
      validator: {
        validate: isRichTextDoc,
        defaultMessage: () => 'A descrição tem um formato inválido',
      },
    },
    options,
  );
}

function nodeText(node: RichTextNode): string {
  if (node.type === 'text') return node.text ?? '';
  if (node.type === 'hardBreak') return '\n';
  const text = (node.content ?? []).map(nodeText).join('');
  return !text || text.endsWith('\n') ? text : `${text}\n`;
}

export function richTextToText(doc: RichTextDoc): string | null {
  return nodeText(doc).trim() || null;
}
