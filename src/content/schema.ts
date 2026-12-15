import { z } from 'zod';

const text = z.string().min(1);
const point = z.tuple([z.number(), z.number()]);

/** Una opción correcta entre varias: `answer` es el índice dentro de `options`. */
const singleAnswer = z.object({
  question: text,
  options: z.array(text).min(2),
  answer: z.number().int().nonnegative(),
  explanation: text,
});

export const choiceSchema = singleAnswer.extend({ type: z.literal('mc') });
export const bugSchema = singleAnswer.extend({ type: z.literal('bug') });
export const multiSchema = z.object({
  type: z.literal('multi'),
  question: text,
  options: z.array(text).min(2),
  answers: z.array(z.number().int().nonnegative()).min(1),
  explanation: text,
});
/** Las opciones se escriben en el orden correcto; el juego las baraja. */
export const orderSchema = z.object({
  type: z.literal('order'),
  question: text,
  options: z.array(text).min(2),
  explanation: text,
});
export const matchSchema = z.object({
  type: z.literal('match'),
  question: text,
  categories: z.array(text).min(2),
  items: z.array(z.tuple([text, z.number().int().nonnegative()])).min(2),
  explanation: text,
});

export const challengeSchema = z.discriminatedUnion('type', [choiceSchema, bugSchema, multiSchema, orderSchema, matchSchema]);

const pieceSchema = z.object({
  name: text,
  kind: z.enum(['node', 'ring', 'frame']),
  color: text,
  art: text.optional(),
  land: point.optional(),
  port: point.optional(),
  labelY: z.number().optional(),
  lines: z.array(text).min(1),
  questions: z.array(singleAnswer).min(1),
});

export const explorableSchema = z.object({
  id: text,
  title: text,
  bg: text,
  card: text,
  view: z.object({ land: point, port: point }),
  center: z.object({ land: point, port: point }),
  centerName: text,
  words: z.object({ unit: text, the: text, on: text, one: text, mode: text, faults: text }),
  intro: z.array(text).min(1),
  finale: z.array(text).min(1),
  simEnd: text,
  diagIntro: z.array(text).min(1),
  order: z.array(text).length(7),
  pieces: z.record(z.string(), pieceSchema),
  sim: z.array(z.object({ piece: text, text })).min(1),
  faults: z.array(z.object({ text, piece: text })).min(4),
});

export const worldSchema = z.object({
  id: text,
  name: text,
  short: text,
  color: text,
  icon: text,
  skills: z.array(text),
  upcoming: z.array(text),
  placement: z.array(choiceSchema).length(3),
  lessons: z.array(z.object({
    id: text,
    title: text,
    cards: z.array(text).min(1),
    challenges: z.array(challengeSchema).min(1),
  })),
  mission: z.object({
    title: text,
    prompt: text,
    placeholder: text,
    criteria: z.array(text).min(1),
  }).nullable(),
  explorable: z.array(explorableSchema),
});

export type Choice = z.infer<typeof singleAnswer>;
export type Challenge = z.infer<typeof challengeSchema>;
export type World = z.infer<typeof worldSchema>;
export type Lesson = World['lessons'][number];
export type Mission = NonNullable<World['mission']>;
export type Explorable = z.infer<typeof explorableSchema>;
export type Piece = z.infer<typeof pieceSchema>;
