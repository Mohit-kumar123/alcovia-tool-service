
import {
  resolveCaller,
  requireStudentAccess,
  getAuthorizedStudents,
} from "../../src/services/authorization.service";

describe("Authorization", () => {
  it("should restrict teens to their own records", () => {
    const caller = resolveCaller("ST001", "teen");

    expect(caller.allowedStudentIds).toEqual(["ST001"]);
  });

  it("should support parents with multiple children", () => {
    const caller = resolveCaller("P004", "parent");

    expect(caller.allowedStudentIds).toEqual(["ST005", "ST006"]);
    expect(getAuthorizedStudents(caller)).toHaveLength(2);
  });

  it.each(["P006", "P007"])(
    "should allow linked parent %s to access a child",
    (parentId) => {
      const caller = resolveCaller(parentId, "parent");

      expect(caller.allowedStudentIds).toEqual(["ST008"]);
    },
  );

  it("should restrict coaches to assigned students", () => {
    const caller = resolveCaller("C02", "coach");

    expect(caller.allowedStudentIds).toEqual(
      expect.arrayContaining([
        "ST003",
        "ST006",
        "ST009",
        "ST011",
        "ST014",
      ]),
    );

    expect(caller.allowedStudentIds).toHaveLength(5);
  });

  it("should reject invalid identities and role mismatches", () => {
    expect(() => resolveCaller("P004", "coach")).toThrow(
      expect.objectContaining({ code: "forbidden" }),
    );

    expect(() => resolveCaller("P999", "parent")).toThrow(
      expect.objectContaining({ code: "forbidden" }),
    );
  });

  it("should reject access to an unrelated student", () => {
    const caller = resolveCaller("P007", "parent");

    expect(() => requireStudentAccess(caller, "ST012")).toThrow(
      expect.objectContaining({ code: "forbidden" }),
    );
  });

  it("should allow access to an authorized student", () => {
    const caller = resolveCaller("P007", "parent");

    expect(requireStudentAccess(caller, "ST008").student_id).toBe("ST008");
  });

  it("should not reveal whether an unauthorized student exists", () => {
    const caller = resolveCaller("ST001", "teen");

    expect(() => requireStudentAccess(caller, "ST999")).toThrow(
      expect.objectContaining({ code: "forbidden" }),
    );
  });
});
