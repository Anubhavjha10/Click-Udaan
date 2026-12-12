import { describe, it, expect, vi, beforeEach } from "vitest";
import handler from "../../api/certificates/verify";
import * as dbModule from "../../api/_lib/db";

function createMockRes() {
  const res: any = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: null as any,
    setHeader(key: string, val: string) {
      res.headers[key] = val;
      return res;
    },
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(payload: any) {
      res.body = payload;
      return res;
    },
  };
  return res;
}

describe("GET /api/certificates/verify", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 400 when certificate ID is missing or whitespace", async () => {
    const res = createMockRes();
    await handler({ method: "GET", query: { query: "   " }, url: "/api/certificates/verify?query=%20" }, res);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toContain("required");
  });

  it("decodes URL-encoded certificate IDs with forward slashes and returns 200", async () => {
    const spy = vi.spyOn(dbModule, "findCertificateByIdOrNumber").mockResolvedValue({
      id: "CU-2026-MSH-WD",
      studentName: "Mani Shankar Himanshu",
      email: "manishankarhimanshu@gmail.com",
      phone: "8789681049",
      course: "Web Developer",
      role: "Web Developer",
      duration: "3 Months",
      startDate: "1 June 2026",
      endDate: "31 August 2026",
      issueDate: "7 September 2026",
      issuedBy: "ClickUdaan",
      certificateId: "CU/2026/MSH/WD",
      verificationNumber: "CU/2026/MSH/WD",
      internshipStatus: "Completed",
      certificateImageUrl: "https://res.cloudinary.com/dt65ueffi/image/upload/v1797063534/Screenshot_2026-12-12_134835_ltklot.png",
      profileImageUrl: "https://res.cloudinary.com/dt65ueffi/image/upload/v1797063547/WhatsApp_Image_2026-12-12_at_13.48.12_cz1gbi.jpg",
    });

    const res = createMockRes();
    await handler(
      { method: "GET", url: "/api/certificates/verify?query=CU%2F2026%2FMSH%2FWD" },
      res
    );

    expect(spy).toHaveBeenCalledWith("CU/2026/MSH/WD");
    expect(res.statusCode).toBe(200);
    expect(res.body.found).toBe(true);
    expect(res.body.certificate.certificateId).toBe("CU/2026/MSH/WD");
    expect(res.body.certificate.studentName).toBe("Mani Shankar Himanshu");
  });

  it("returns 404 when certificate is not found", async () => {
    vi.spyOn(dbModule, "findCertificateByIdOrNumber").mockResolvedValue(null);

    const res = createMockRes();
    await handler({ method: "GET", query: { query: "CU/9999/NONE" } }, res);

    expect(res.statusCode).toBe(404);
    expect(res.body.found).toBe(false);
  });

  it("returns 500 with generic message on database error without leaking env vars", async () => {
    vi.spyOn(dbModule, "findCertificateByIdOrNumber").mockRejectedValue(
      new Error("Server Firestore configuration error: FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY missing")
    );

    const res = createMockRes();
    await handler({ method: "GET", query: { query: "CU/2026/MSH/WD" } }, res);

    expect(res.statusCode).toBe(500);
    expect(res.body.error).not.toContain("FIREBASE_CLIENT_EMAIL");
    expect(res.body.error).not.toContain("FIREBASE_PRIVATE_KEY");
    expect(res.body.error).toContain("try again later");
  });
});
