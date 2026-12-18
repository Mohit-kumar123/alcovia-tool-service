
export interface IFaq {
  faq_id: string;
  question: string;
  answer: string;
  category: string;
  updated_at: string;
  audience: "all" | "internal";
}
