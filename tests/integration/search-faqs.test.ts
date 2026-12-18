import request from "supertest";
import app from "../../src/app";
import sampleCalls from "../../data/sample_calls.json";

describe("POST /tools/search_faqs", () => {
  function callTool(caller_id: string, role: string, query: string) {
    return request(app).post("/tools/search_faqs").send({
      caller_id,
      role,
      args: { query },
    });
  }

  it("should rank the official sample FAQ first", async () => {
    const sample = sampleCalls.find((call) => call.tool === "search_faqs");

    if (!sample) {
      throw new Error("Official FAQ sample is missing");
    }

    const response = await request(app).post("/tools/search_faqs").send(sample.request);

    expect(response.status).toBe(200);
    expect(response.body.data.results[0].faq_id).toBe("F004");
  });

  it.each([
    "what is the programme fee",
    "can I change my coach",
    "when is my next mentor session",
    "how do I reschedule my dentist session",
    "can I get a refund for a missed session",
    "how many sessions a month",
  ])("should abstain from unrelated or unsupported query: %s", async (query) => {
    const response = await callTool("P001", "parent", query);

    expect(response.status).toBe(200);
    expect(response.body.data.results).toEqual([]);
  });

  it.each([
    ["payment options", "F014"],
    ["workshop timings", "F009"],
    ["refund after 14 days", "F018"],
    ["how long is a coach check-in", "F004"],
    ["how many reschedules per month", "F017"],
    ["how to talk to my coach", "F006"],
    ["privacy policy", "F019"],
  ] as const)("should recognize the supported FAQ paraphrase: %s", async (query, faqId) => {
    const response = await callTool("P001", "parent", query);

    expect(response.status).toBe(200);
    expect(response.body.data.results[0].faq_id).toBe(faqId);
  });

  it("should return the latest refund policy", async () => {
    const response = await callTool("P001", "parent", "refund policy");

    expect(response.body.data.results[0].faq_id).toBe("F018");

    expect(response.body.data.results).not.toContainEqual(
      expect.objectContaining({ faq_id: "F003" }),
    );
  });

  it("should recognize rescheduling paraphrases and exclude outdated policies", async () => {
    const response = await callTool("P001", "parent", "how do I move my session");

    expect(response.body.data.results[0].faq_id).toBe("F017");

    expect(response.body.data.results).not.toContainEqual(
      expect.objectContaining({ faq_id: "F002" }),
    );
  });

  it("should allow coaches to access retention policies", async () => {
    const response = await callTool("C01", "coach", "retention discount");

    expect(response.status).toBe(200);
    expect(response.body.data.results[0].faq_id).toBe("F020");
  });

  it("should allow coaches to access escalation policies", async () => {
    const response = await callTool("C01", "coach", "escalation SLA");

    expect(response.status).toBe(200);
    expect(response.body.data.results[0].faq_id).toBe("F021");
  });

  it.each([
    ["P001", "parent"],
    ["ST004", "teen"],
  ])("should prevent internal FAQ disclosure to %s", async (id, role) => {
    const retention = await callTool(id, role, "retention discount");
    const escalation = await callTool(id, role, "escalation SLA");

    expect(retention.status).toBe(200);
    expect(retention.body.data.results).toEqual([]);

    expect(escalation.status).toBe(200);
    expect(escalation.body.data.results).toEqual([]);
  });

  it("should return no results for unrelated queries", async () => {
    const response = await callTool("ST004", "teen", "weather forecast tomorrow");

    expect(response.status).toBe(200);
    expect(response.body.data.results).toEqual([]);
  });

  it("should reject invalid callers even for public FAQs", async () => {
    const response = await callTool("P999", "parent", "refund policy");

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("forbidden");
  });
});
