import request from "supertest";
import app from "../../src/app";

describe("GET /tools", () => {
  const expectedTools = [
    {
      name: "list_students",
      required: [],
      properties: ["name"],
    },
    {
      name: "get_roadmap",
      required: ["student_id"],
      properties: ["student_id"],
    },
    {
      name: "list_sessions",
      required: ["student_id"],
      properties: ["student_id", "status"],
    },
    {
      name: "get_progress",
      required: ["student_id"],
      properties: ["student_id", "from", "to"],
    },
    {
      name: "search_faqs",
      required: ["query"],
      properties: ["query"],
    },
    {
      name: "reschedule_session",
      required: ["session_id", "new_datetime"],
      properties: ["session_id", "new_datetime"],
    },
    {
      name: "escalate_to_coach",
      required: ["student_id", "reason", "summary"],
      properties: ["student_id", "reason", "summary"],
    },
    {
      name: "log_feedback",
      required: ["student_id", "text"],
      properties: ["student_id", "text"],
    },
  ];

  it("should expose exactly eight distinct tool definitions", async () => {
    const response = await request(app).get("/tools");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(8);

    expect(response.body).toEqual(
      expect.arrayContaining(
        expectedTools.map(({ name }) => ({
          name,
          description: expect.stringMatching(/\S/),
          parameters: expect.objectContaining({
            type: "object",
            properties: expect.any(Object),
          }),
        })),
      ),
    );
  });

  it.each(expectedTools)(
    "should expose the correct argument schema for $name",
    async ({ name, required, properties }) => {
      const response = await request(app).get("/tools");

      const tool = response.body.find((definition: { name: string }) => definition.name === name);

      expect(tool).toBeDefined();

      expect(Object.keys(tool.parameters.properties).sort()).toEqual([...properties].sort());

      expect([...(tool.parameters.required ?? [])].sort()).toEqual([...required].sort());
    },
  );

  it("should expose the allowed session status values", async () => {
    const response = await request(app).get("/tools");

    const tool = response.body.find(
      (definition: { name: string }) => definition.name === "list_sessions",
    );

    expect(tool.parameters.properties.status.enum).toEqual(
      expect.arrayContaining(["upcoming", "past"]),
    );

    expect(tool.parameters.properties.status.enum).toHaveLength(2);
  });
});
