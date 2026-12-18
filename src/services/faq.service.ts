import { ICallerContext } from "../interfaces/caller.interface";
import { IFaq } from "../interfaces/faq.interface";
import { dataRepository } from "../repositories/data.repository";
import { ToolArgs } from "../schemas/tool.schemas";
import { Role } from "../types/tool.types";
import { getNowISO } from "../utils/clock";
import { normalizeFaqText, scoreFaq } from "../utils/faq-search";

export function getCurrentFaqs(role: Role): IFaq[] {
  const latestFaqs = new Map<string, IFaq>();
  const today = getNowISO().slice(0, 10);

  for (const faq of dataRepository.getFaqs()) {
    if (faq.audience === "internal" && role !== "coach") {
      continue;
    }

    if (faq.updated_at > today) {
      continue;
    }

    const key = normalizeFaqText(faq.question);
    const existing = latestFaqs.get(key);

    if (!existing || faq.updated_at > existing.updated_at) {
      latestFaqs.set(key, faq);
    }
  }

  return Array.from(latestFaqs.values());
}

export function searchFaqs(caller: ICallerContext, args: ToolArgs<"search_faqs">) {
  const results = getCurrentFaqs(caller.role)
    .map((faq) => ({
      faq,
      score: scoreFaq(args.query, faq),
    }))
    .filter((result) => result.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.faq.updated_at.localeCompare(a.faq.updated_at) ||
        a.faq.faq_id.localeCompare(b.faq.faq_id),
    )
    .map(({ faq }) => ({
      faq_id: faq.faq_id,
      question: faq.question,
      answer: faq.answer,
      updated_at: faq.updated_at,
    }));

  return { results };
}
