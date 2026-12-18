import { IFaq } from "../../src/interfaces/faq.interface";
import { normalizeFaqText, scoreFaq } from "../../src/utils/faq-search";

const durationFaq: IFaq = {
  faq_id: "F004",
  question: "How long is a mentor session?",
  answer: "A one-on-one mentor session is 45 minutes. Coach check-ins are 30 minutes.",
  category: "sessions",
  updated_at: "2026-02-11",
  audience: "all",
};

describe("FAQ search algorithm", () => {
  it("should normalize capitalization, whitespace and punctuation", () => {
    expect(normalizeFaqText("  How LONG?  ")).toBe("how long");
  });

  it("should prioritize exact questions", () => {
    expect(scoreFaq("how long is a mentor session", durationFaq)).toBe(100);
  });

  it("should recognize common synonyms", () => {
    expect(scoreFaq("session duration", durationFaq)).toBeGreaterThan(0);
  });

  it("should reject unrelated queries", () => {
    expect(scoreFaq("weather forecast tomorrow", durationFaq)).toBe(0);
  });

  it("should reject queries containing only generic words", () => {
    expect(scoreFaq("what is", durationFaq)).toBe(0);
  });

  it("should safely handle inherited object property names", () => {
    expect(scoreFaq("constructor", durationFaq)).toBe(0);
  });
});
