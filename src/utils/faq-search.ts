import { IFaq } from "../interfaces/faq.interface";

const STOP_WORDS = new Set(
  "a an the is are was were do does did can could would should will i my me we our you your to of for in on at and or with how much many please tell about it this that there get have has if want need policy policies after before within what which who where when why s".split(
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
  missed: "miss",
  misses: "miss",
  missing: "miss",
  talk: "contact",
  reach: "contact",
  message: "contact",
  switch: "change",
  paused: "pause",
  pausing: "pause",
  options: "method",
  option: "method",
  pay: "payment",
  installments: "instalment",
  installment: "instalment",
  college: "university",
};

const FAQ_TOPICS: Record<string, readonly [anchors: string, aliases: string]> = {
  "what is the alcovia programme": [
    "alcovia program",
    "program age teen year long ambition building",
  ],
  "how do i reschedule a session": [
    "reschedule",
    "reschedule session notice hours days limit monthly month times per student allowed often",
  ],
  "what is the refund policy": ["refund", "refund period days eligible eligibility start date"],
  "how long is a mentor session": ["mentor long checkin", "coach checkin minutes session long"],
  "what happens if a student misses a session": [
    "miss absence",
    "miss session absent absence notice used",
  ],
  "how do i contact my coach": ["coach contact", "coach contact app reply working day"],
  "how often do parents get a progress report": ["report", "parents progress report monthly month"],
  "where can i download the app": ["download app", "app download install link whatsapp onboarding"],
  "when are workshops held": ["workshop", "workshop timing schedule saturday monthly month"],
  "can i change my mentor": ["mentor", "mentor change replacement weeks request"],
  "can the programme be paused": ["pause", "pause program break exams travel weeks year"],
  "what is a roadmap": [
    "roadmap goal milestone",
    "roadmap personal plan goals milestones due dates",
  ],
  "how is progress tracked": ["progress", "progress track coach checkin logs update milestones"],
  "what payment methods are accepted": [
    "payment upi card bank banking instalment",
    "payment method upi net banking bank card credit debit quarterly instalments full",
  ],
  "is there a sibling discount": ["sibling discount", "sibling discount second child family"],
  "is there a winter break": [
    "winter break holiday",
    "winter break holiday sessions dates december january",
  ],
  "how is student data protected": [
    "data privacy",
    "student data privacy protected safe security see access",
  ],
  "what retention discount can a coach offer": [
    "retention renewal discount",
    "retention renewal discount approval coach offer",
  ],
  "what is the escalation sla": [
    "escalation sla",
    "escalation sla response resolution time hours days working",
  ],
  "what are the support hours on whatsapp": [
    "whatsapp support",
    "whatsapp support hours time timing monday saturday",
  ],
  "do students get a certificate": [
    "certificate portfolio",
    "student certificate portfolio completion year",
  ],
  "does alcovia help with university applications": [
    "university application",
    "university applications profile activity list write submit",
  ],
};

export function normalizeFaqText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value: string): Set<string> {
  const normalized = normalizeFaqText(value)
    .replace(/\bmoney back\b/g, "refund")
    .replace(/\bcheck ins?\b/g, "checkin")
    .replace(/\bno show\b/g, "absence");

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
  const question = normalizeFaqText(faq.question);

  if (normalizeFaqText(query) === question) {
    return 100;
  }

  const queryWords = [...tokenize(query)];

  if (queryWords.length === 0) {
    return 0;
  }

  const questionWords = tokenize(faq.question);

  const topic = Object.hasOwn(FAQ_TOPICS, question) ? FAQ_TOPICS[question] : undefined;

  const anchorWords = topic ? tokenize(topic[0]) : questionWords;
  const aliasWords = topic ? tokenize(topic[1]) : new Set<string>();

  if (!queryWords.some((word) => anchorWords.has(word))) {
    return 0;
  }

  let score = 0;

  for (const word of queryWords) {
    if (questionWords.has(word)) {
      score += 4;
    } else if (aliasWords.has(word)) {
      score += 2;
    } else {
      return 0;
    }
  }

  return score;
}
