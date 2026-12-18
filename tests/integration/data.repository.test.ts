
import { DataRepository } from "../../src/repositories/data.repository";
import { loadDataset } from "../../src/repositories/data-loader";
import { getNowISO } from "../../src/utils/clock";

describe("DataRepository", () => {
  let repository: DataRepository;

  beforeEach(() => {
    repository = new DataRepository();
  });

  it("should load the supplied dataset", () => {
    expect(repository.getStudents()).toHaveLength(15);
    expect(repository.getFaqs()).toHaveLength(24);
  });

  it("should remove duplicate sessions", () => {
    expect(loadDataset().sessions).toHaveLength(69);
    expect(repository.getAllSessions()).toHaveLength(68);

    const duplicates = repository
      .getAllSessions()
      .filter((session) => session.session_id === "S057");

    expect(duplicates).toHaveLength(1);
  });

  it("should normalize student IDs", () => {
    expect(repository.getStudentById(" st003 ")?.student_id).toBe("ST003");

    const entry = repository
      .getProgressByStudentId("ST003")
      .find((log) => log.log_id === "L010");

    expect(entry?.student_id).toBe("ST003");
  });

  it.each([
    ["ST002", "L006", "2026-12-17"],
    ["ST006", "L023", "2026-12-07"],
    ["ST011", "L042", "2026-11-09"],
  ])(
    "should normalize progress dates for %s (%s)",
    (studentId, logId, expectedDate) => {
      const entry = repository
        .getProgressByStudentId(studentId)
        .find((log) => log.log_id === logId);

      expect(entry?.date).toBe(expectedDate);
    },
  );

  it("should handle missing student data", () => {
    expect(repository.getRoadmapByStudentId("ST015")).toBeUndefined();
    expect(repository.getProgressByStudentId("ST015")).toEqual([]);
    expect(repository.getStudentById("ST999")).toBeUndefined();
  });

  it("should prevent accidental mutation of retrieved records", () => {
    const session = repository.getSessionById("S005");

    if (!session) {
      throw new Error("Expected session S005 to exist");
    }

    session.start = "2027-01-10T17:30:00+05:30";

    expect(repository.getSessionById("S005")?.start).toBe(
      "2026-12-29T16:30:00+05:30",
    );
  });

  it("should update session state and restore it on reset", () => {
    repository.updateSessionStart("S005", "2026-12-28T17:30:00+05:30");

    expect(repository.getSessionById("S005")?.start).toBe(
      "2026-12-28T17:30:00+05:30",
    );

    repository.reset();

    expect(repository.getSessionById("S005")?.start).toBe(
      "2026-12-29T16:30:00+05:30",
    );
  });

  it("should use the fixed application clock", () => {
    expect(getNowISO()).toBe("2026-12-21T10:00:00+05:30");
  });
});
