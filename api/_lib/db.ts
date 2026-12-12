import { getAdminFirestore } from "./firebaseAdmin.js";

const FIRESTORE_QUERY_TIMEOUT_MS = 8000; // 8s timeout

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  let timer: NodeJS.Timeout;
  const timeoutPromise = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), ms);
  });
  return Promise.race([
    promise.then((res) => {
      clearTimeout(timer);
      return res;
    }),
    timeoutPromise,
  ]).catch((err) => {
    clearTimeout(timer);
    console.warn("[DB] Firestore query failed or timed out:", err?.message || err);
    return null;
  });
}

async function withTimeoutOrThrow<T>(promise: Promise<T>, ms: number, operation: string): Promise<T> {
  let timer: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Database timeout during ${operation}`)), ms);
  });
  try {
    const result = await Promise.race([promise, timeoutPromise]);
    clearTimeout(timer!);
    return result;
  } catch (err) {
    clearTimeout(timer!);
    throw err;
  }
}

export interface StudentCertificateRecord {
  id: string;
  studentName: string;
  name?: string;
  email: string;
  phone?: string;
  course: string;
  role?: string;
  programType?: string;
  duration: string;
  startDate?: string;
  endDate?: string;
  issueDate: string;
  issuedBy?: string;
  organization?: string;
  certificateId: string;
  verificationNumber: string;
  internshipStatus?: string;
  certificateImageUrl?: string;
  profileImageUrl?: string;
  offerLetterUrl?: string;
  college?: string;
  coursepartner?: string;
  active?: boolean;
}

function mapCertificateDoc(
  docId: string,
  data: FirebaseFirestore.DocumentData
): StudentCertificateRecord {
  return {
    id: docId,
    studentName: data.studentName || data.name || "",
    email: data.email || "",
    phone: data.phone || "",
    course: data.course || "",
    role: data.role || data.course || "",
    programType: data.programType || "Internship",
    duration: data.duration || "",
    startDate: data.startDate || "",
    endDate: data.endDate || "",
    issueDate: data.issueDate || "",
    issuedBy: data.issuedBy || data.organization || "ClickUdaan",
    organization: data.organization || data.issuedBy || "ClickUdaan",
    certificateId: data.certificateId || docId,
    verificationNumber: data.verificationNumber || data.certificateId || docId,
    internshipStatus: data.internshipStatus || "Completed",
    certificateImageUrl: data.certificateImageUrl || "",
    profileImageUrl: data.profileImageUrl || "",
    offerLetterUrl: data.offerLetterUrl || "",
    college: data.college || "",
    coursepartner: data.coursepartner || "",
    active: data.active,
  };
}

/**
 * Query student records by verified email from Firestore.
 * Firestore is the ONLY source of truth. Zero hardcoded fallbacks.
 */
export async function findStudentRecordsByEmail(
  email: string
): Promise<StudentCertificateRecord[]> {
  const normalized = email.trim().toLowerCase();
  const db = getAdminFirestore();

  if (!db) {
    throw new Error(
      "Server Firestore configuration error: Firebase Admin credentials (FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) are required on the server."
    );
  }

  try {
    const snapshot = await withTimeout(
      db.collection("certificates").where("email", "==", normalized).get(),
      FIRESTORE_QUERY_TIMEOUT_MS
    );

    if (!snapshot || snapshot.empty) {
      return [];
    }

    const records: StudentCertificateRecord[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data && data.active !== false) {
        records.push(mapCertificateDoc(doc.id, data));
      }
    });

    return records;
  } catch (err: any) {
    console.error("Firestore Admin query error in findStudentRecordsByEmail:", err);
    throw new Error(err.message || "Failed to query student records from Firestore.");
  }
}

/**
 * Verify a certificate by Certificate ID or Verification Number.
 * Firestore is the ONLY source of truth. Zero hardcoded fallbacks.
 */
export async function findCertificateByIdOrNumber(
  query: string
): Promise<StudentCertificateRecord | null> {
  const q = query.trim();
  const db = getAdminFirestore();

  if (!db) {
    throw new Error(
      "Server Firestore configuration error: Firebase Admin credentials (FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) are required on the server."
    );
  }

  try {
    const candidates = [q];
    const upper = q.toUpperCase();
    if (upper !== q) {
      candidates.push(upper);
    }

    for (const term of candidates) {
      // 1. Try direct document get by safe ID (Firestore doc IDs cannot contain '/')
      const safeDocId = term.replace(/\//g, "-");
      const docIdsToCheck = term.includes("/") ? [safeDocId] : [term];
      for (const docId of docIdsToCheck) {
        if (!docId || docId.includes("/") || docId === "." || docId === "..") continue;
        const docRef = db.collection("certificates").doc(docId);
        const docSnap = await withTimeoutOrThrow(
          docRef.get(),
          FIRESTORE_QUERY_TIMEOUT_MS,
          "direct certificate lookup"
        );
        if (docSnap && docSnap.exists) {
          const data = docSnap.data();
          if (data && data.active !== false) {
            return mapCertificateDoc(docSnap.id, data);
          }
        }
      }

      // 2. Query by certificateId
      const byCertId = await withTimeoutOrThrow(
        db.collection("certificates").where("certificateId", "==", term).limit(1).get(),
        FIRESTORE_QUERY_TIMEOUT_MS,
        "certificateId query"
      );
      if (byCertId && !byCertId.empty) {
        const docSnap = byCertId.docs[0];
        const data = docSnap.data();
        if (data && data.active !== false) {
          return mapCertificateDoc(docSnap.id, data);
        }
      }

      // 3. Query by verificationNumber
      const byVerifNo = await withTimeoutOrThrow(
        db.collection("certificates").where("verificationNumber", "==", term).limit(1).get(),
        FIRESTORE_QUERY_TIMEOUT_MS,
        "verificationNumber query"
      );
      if (byVerifNo && !byVerifNo.empty) {
        const docSnap = byVerifNo.docs[0];
        const data = docSnap.data();
        if (data && data.active !== false) {
          return mapCertificateDoc(docSnap.id, data);
        }
      }
    }

    // Not found in Firestore
    return null;
  } catch (err: any) {
    console.error("Firestore Admin query error in findCertificateByIdOrNumber:", err);
    throw new Error(err.message || "Failed to query certificate from Firestore.");
  }
}
