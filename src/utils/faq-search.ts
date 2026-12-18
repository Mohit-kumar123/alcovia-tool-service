import { IFaq } from "../interfaces/faq.interface";

const STOP_WORDS = new Set(
  "a an the is are was were do does did can could would should will i my me we our you your to of for in on at and or with how much many please tell about it this that there get have has if want need policy policies after before within what which who where when why".split(
    " ",
  ),
);

const WORD_ALIASES: Record<string, string> = {
  rescheduling: "reschedule",
  rescheduled: "reschedule",
  reschedules: "reschedule",
  rebook: "reschedule",
  move: "reschedule",
  shift: "reschedule",
  postpone: "reschedule",
  duration: "long",
  length: "long",
  programme: "program",
  programmes: "program",
  coaches: "coach",
  policies: "policy",
};

export function normalizeFaqText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value: string): Set<string> {
  const normalized = normalizeFaqText(value).replace(/\bmoney back\b/g, "refund");

  const words = normalized
    .split(" ")
    .filter((word) => word && !STOP_WORDS.has(word) && !/^\d+$/.test(word))
    .map((word) => {
      const alias = Object.hasOwn(WORD_ALIASES, word) ? WORD_ALIASES[word] : undefined;
      if (alias) {
        return alias;
      }

      if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) {
        return word.slice(0, -1);
      }

      return word;
    });

  return new Set(words);
}

export function scoreFaq(query: string, faq: IFaq): number {
  if (normalizeFaqText(query) === normalizeFaqText(faq.question)) {
    return 100;
  }

  const queryWords = [...tokenize(query)];

  if (queryWords.length === 0) {
    return 0;
  }

  const questionWords = tokenize(faq.question);
  const answerWords = tokenize(faq.answer);

  let questionMatches = 0;
  let answerMatches = 0;

  for (const word of queryWords) {
    if (questionWords.has(word)) {
      questionMatches++;
    } else if (answerWords.has(word)) {
      answerMatches++;
    }
  }

  const matches = questionMatches + answerMatches;
  const coverage = matches / queryWords.length;

  if (coverage < 0.6) {
    return 0;
  }

  if (questionMatches === 0 && (matches < 2 || matches !== queryWords.length)) {
    return 0;
  }

  return questionMatches * 4 + answerMatches * 2;
}
