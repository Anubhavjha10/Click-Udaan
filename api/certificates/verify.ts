import { findCertificateByIdOrNumber } from "../_lib/db.js";

function extractQueryParam(req: any): string {
  if (req.method === "GET") {
    const rawFromQuery = req.query?.query ?? req.query?.id ?? req.query?.certificateId;
    if (Array.isArray(rawFromQuery)) {
      return typeof rawFromQuery[0] === "string" ? rawFromQuery[0] : "";
    }
    if (typeof rawFromQuery === "string" && rawFromQuery.trim() !== "") {
      return rawFromQuery;
    }
    if (req.url) {
      try {
        const url = new URL(req.url, `http://${req.headers?.host || "localhost"}`);
        return (
          url.searchParams.get("query") ||
          url.searchParams.get("id") ||
          url.searchParams.get("certificateId") ||
          ""
        );
      } catch {
        return "";
      }
    }
    return "";
  }

  let body: any = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  const rawBody = body?.query ?? body?.id ?? body?.certificateId ?? body?.verificationNumber ?? "";
  return typeof rawBody === "string" ? rawBody : "";
}

export default async function handler(req: any, res: any) {
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const query = extractQueryParam(req).trim();

    if (!query) {
      return res.status(400).json({ error: "Certificate ID or Verification Number is required." });
    }

    const cert = await findCertificateByIdOrNumber(query);

    if (!cert) {
      return res.status(404).json({
        found: false,
        error: "Certificate not found. Please check your Certificate ID and try again.",
      });
    }

    return res.status(200).json({
      found: true,
      certificate: {
        studentName: cert.studentName || cert.name,
        email: cert.email || null,
        phone: cert.phone || null,
        course: cert.course,
        role: cert.role || cert.course,
        programType: cert.programType || "Internship",
        duration: cert.duration,
        startDate: cert.startDate || null,
        endDate: cert.endDate || null,
        issueDate: cert.issueDate,
        issuedBy: cert.issuedBy || cert.organization || "ClickUdaan",
        certificateId: cert.certificateId || cert.id,
        verificationNumber: cert.verificationNumber || cert.id,
        internshipStatus: cert.internshipStatus || "Completed",
        certificateImageUrl: cert.certificateImageUrl || null,
        profileImageUrl: cert.profileImageUrl || null,
        college: cert.college || null,
        coursepartner: cert.coursepartner || null,
      },
    });
  } catch (err: any) {
    console.error("[VERIFY_CERTIFICATE] Error checking certificate:", {
      name: err?.name || "Error",
      code: err?.code || "INTERNAL_ERROR",
      message: err?.message || String(err),
    });
    return res.status(500).json({
      error: "Unable to verify certificate right now due to a server error. Please try again later.",
    });
  }
}
