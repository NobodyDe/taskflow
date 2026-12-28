import {
  Accessibility,
  KeyboardSensor,
  PointerActivationConstraints,
  PointerSensor,
  type DragEndEvent,
  type DragDropManagerInput,
} from '@dnd-kit/dom'

const { Delay, Distance } = PointerActivationConstraints

export const dragSensors: DragDropManagerInput['sensors'] = [
  PointerSensor.configure({
    // No toque, segurar 250 ms separa arrastar de rolar a página. No mouse, 5 px separam arrastar de clicar.
    activationConstraints: ({ pointerType }) =>
      pointerType === 'touch'
        ? [new Delay({ value: 250, tolerance: 5 })]
        : [new Distance({ value: 5 })],
  }),
  KeyboardSensor.configure({
    offset: { x: 260, y: 80 },
    // Enter continua abrindo a tarefa.
    keyboardCodes: {
      start: ['Space'],
      end: ['Space'],
      cancel: ['Escape'],
      up: ['ArrowUp'],
      down: ['ArrowDown'],
      left: ['ArrowLeft'],
      right: ['ArrowRight'],
    },
  }),
]

type DragOperation = Pick<DragEndEvent, 'operation'>

function labelOf(item: DragOperation['operation']['source' | 'target']) {
  return String(item?.data.label ?? '')
}

export const dragPlugins: DragDropManagerInput['plugins'] = (defaults) => [
  ...defaults,
  Accessibility.configure({
    screenReaderInstructions: {
      draggable: 'Pressione Espaço para mover, use as setas e Espaço para soltar. Esc cancela.',
    },
    announcements: {
      dragstart: ({ operation }: DragOperation) => `Movendo ${labelOf(operation.source)}.`,
      dragover: ({ operation }: DragOperation) =>
        operation.target ? `Sobre ${labelOf(operation.target)}.` : undefined,
      dragend: ({ operation, canceled }: DragEndEvent) =>
        canceled || !operation.target
          ? 'Movimento cancelado.'
          : `${labelOf(operation.source)} solta em ${labelOf(operation.target)}.`,
    },
  }),
]
