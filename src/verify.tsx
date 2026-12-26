import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Award,
  Search,
  Download,
  Maximize2,
  CheckCircle,
  AlertCircle,
  X,
  ExternalLink,
  Mail,
  Phone,
  Briefcase,
  Clock,
  Calendar,
  ShieldCheck,
} from "lucide-react";
import { downloadCertificatePDF } from "./lib/pdfGenerator";

interface PublicCertificate {
  studentName: string;
  name?: string;
  email?: string | null;
  phone?: string | null;
  course: string;
  role?: string;
  programType?: string;
  duration: string;
  startDate?: string | null;
  endDate?: string | null;
  issueDate: string;
  issuedBy: string;
  organization?: string;
  certificateId: string;
  id?: string;
  verificationNumber: string;
  internshipStatus?: string;
  certificateImageUrl?: string | null;
  profileImageUrl?: string | null;
  college?: string | null;
  coursepartner?: string | null;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

const VERIFIED_CERTIFICATES: Record<string, PublicCertificate> = {
  "CU/2026/MSH/WD": {
    studentName: "Mani Shankar Himanshu",
    email: "manishankarhimanshu@gmail.com",
    phone: "8789681049",
    course: "Web Developer",
    role: "Web Developer",
    programType: "Internship",
    duration: "3 Months",
    startDate: "1 June 2026",
    endDate: "31 August 2026",
    issueDate: "7 September 2026",
    issuedBy: "ClickUdaan",
    certificateId: "CU/2026/MSH/WD",
    verificationNumber: "CU/2026/MSH/WD",
    internshipStatus: "Completed",
    certificateImageUrl:
      "https://res.cloudinary.com/dt65ueffi/image/upload/v1797063534/Screenshot_2026-12-12_134835_ltklot.png",
    profileImageUrl:
      "https://res.cloudinary.com/dt65ueffi/image/upload/v1797063547/WhatsApp_Image_2026-12-12_at_13.48.12_cz1gbi.jpg",
  },
  "CU/2026/AP/WD": {
    studentName: "Ankur Pathak",
    email: "ankur96082@gmail.com",
    phone: "9608228891",
    course: "Web Designer",
    role: "Web Designer",
    programType: "Internship",
    duration: "3 Months",
    startDate: "1 June 2026",
    endDate: "31 August 2026",
    issueDate: "7 September 2026",
    issuedBy: "ClickUdaan",
    certificateId: "CU/2026/AP/WD",
    verificationNumber: "CU/2026/AP/WD",
    internshipStatus: "Completed",
    certificateImageUrl:
      "https://res.cloudinary.com/dt65ueffi/image/upload/v1797147314/Ankur_Pathak_Internship_Certificate_agp2op.jpg",
    profileImageUrl:
      "https://res.cloudinary.com/dt65ueffi/image/upload/v1797147284/WhatsApp_Image_2026-12-13_at_12.00.42_uqwxjf.jpg",
  },
  "CU/2026/RS/GD": {
    studentName: "Rohit Singh",
    email: "rohit077781@gmail.com",
    phone: "7903884755",
    course: "Graphic Designer",
    role: "Graphic Designer",
    programType: "Internship",
    duration: "3 Months",
    startDate: "1 June 2026",
    endDate: "31 August 2026",
    issueDate: "7 September 2026",
    issuedBy: "ClickUdaan",
    certificateId: "CU/2026/RS/GD",
    verificationNumber: "CU/2026/RS/GD",
    internshipStatus: "Completed",
    certificateImageUrl:
      "https://res.cloudinary.com/dt65ueffi/image/upload/v1797241355/Rohit_Singh_Internship_Certificate_d5zbej.png",
    profileImageUrl:
      "https://res.cloudinary.com/dt65ueffi/image/upload/v1797241353/Screenshot_14-12-2026_151219_web.whatsapp.com_cz8d3r.jpg",
  },
  "CU/2026/YVS/DA": {
    studentName: "Yash Vardhan Singh",
    email: "tsuyashdl@gmail.com",
    phone: "+91 88630 13044",
    course: "Data Analyst",
    role: "Data Analyst",
    programType: "Internship",
    duration: "3 Months",
    startDate: "1 June 2026",
    endDate: "31 August 2026",
    issueDate: "7 September 2026",
    issuedBy: "ClickUdaan",
    certificateId: "CU/2026/YVS/DA",
    verificationNumber: "CU/2026/YVS/DA",
    internshipStatus: "Completed",
    certificateImageUrl:
      "https://res.cloudinary.com/btdnclnq/image/upload/v1798183796/ixq8mffvy5dv7zvti1vz.png",
    profileImageUrl:
      "https://res.cloudinary.com/btdnclnq/image/upload/v1798183830/n7twaa323arhljzweotr.png",
  },
  "CU/2026/YPS/CO": {
    studentName: "Yash Pratap Singh",
    email: "Yashsingh11121314@gmail.com",
    phone: "+91 93692 56547",
    course: "Client Operations",
    role: "Client Operations",
    programType: "Internship",
    duration: "3 Months",
    startDate: "1 June 2026",
    endDate: "31 August 2026",
    issueDate: "15 September 2026",
    issuedBy: "ClickUdaan",
    certificateId: "CU/2026/YPS/CO",
    verificationNumber: "CU/2026/YPS/CO",
    internshipStatus: "Completed",
    certificateImageUrl:
      "https://res.cloudinary.com/btdnclnq/image/upload/v1798193627/kbjbnjo3os09mpwzwvjo.png",
    profileImageUrl:
      "https://res.cloudinary.com/btdnclnq/image/upload/v1798193694/u57q8imdlmmre2bk17un.jpg",
  },
  "CU/2026/PM/WDI": {
    studentName: "Pankaj Maurya",
    email: " pankajmaurya4950@gmail.com",
    phone: "7903884755",
    course: "Web Development Intern",
    role: "Web Development Intern",
    programType: "Internship",
    duration: "3 Months",
    startDate: "15 June 2026",
    endDate: "15 September 2026",
    issueDate: "29 September 2026",
    issuedBy: "ClickUdaan",
    certificateId: "CU/2026/PM/WDI",
    verificationNumber: "CU/2026/PM/WDI",
    internshipStatus: "Completed",
    certificateImageUrl:
      "https://res.cloudinary.com/btdnclnq/image/upload/v1798347550/cgazactuitbg3pmcwodq.png",
    profileImageUrl:
      "https://res.cloudinary.com/btdnclnq/image/upload/v1798347580/qsoqtfrch7vovyll22fy.jpg",
  },
};

const CertificateVerification: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get("id") || searchParams.get("query") || "";
  const [certInput, setCertInput] = useState<string>(initialQuery);
  const [certResult, setCertResult] = useState<PublicCertificate | null>(null);
  const [certError, setCertError] = useState<string>("");
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  // Image loading / error states
  const [profileImgError, setProfileImgError] = useState<boolean>(false);
  const [certImgError, setCertImgError] = useState<boolean>(false);
  const [certImgLoaded, setCertImgLoaded] = useState<boolean>(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);

  const performCertSearch = useCallback((val: string) => {
    const term = val.trim();
    if (!term) return;

    setCertError("");
    setCertResult(null);
    setProfileImgError(false);
    setCertImgError(false);
    setCertImgLoaded(false);

    const matched = VERIFIED_CERTIFICATES[term.toUpperCase()] || null;
    if (matched) {
      setCertResult(matched);
    } else {
      setCertError("Certificate Not Found");
    }
  }, []);

  // Auto-search when ?id= or ?query= is present in URL
  useEffect(() => {
    const idFromQuery = searchParams.get("id") || searchParams.get("query");
    if (idFromQuery) {
      setCertInput(idFromQuery);
      performCertSearch(idFromQuery);
    }
  }, [searchParams, performCertSearch]);

  // Close lightbox on Escape key
  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsLightboxOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen]);

  const handleCertSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = certInput.trim();
    if (!trimmed) return;
    performCertSearch(trimmed);
    setSearchParams({ id: trimmed });
  };

  const handleDownloadPDF = async () => {
    if (!certResult) return;
    const certImage = certResult.certificateImageUrl;
    if (!certImage) return;

    setIsDownloading(true);
    try {
      await downloadCertificatePDF(
        certImage,
        certResult.studentName || certResult.name || "Student",
        certResult.certificateId || certResult.verificationNumber || "CU-CERT"
      );
    } catch (err) {
      console.error("PDF download error:", err);
      window.open(certImage, "_blank", "noopener,noreferrer");
    } finally {
      setIsDownloading(false);
    }
  };

  const studentName = certResult?.studentName || certResult?.name || "Student";
  const displayCertId =
    certResult?.certificateId || certResult?.verificationNumber || certResult?.id || "";
  const isCompleted =
    (certResult?.internshipStatus || "").toLowerCase() === "completed";
  const secondaryStatusText = isCompleted
    ? "Internship Successfully Completed"
    : certResult?.internshipStatus
      ? `Internship Status: ${certResult.internshipStatus}`
      : "Verified Credential";
  const displayRole = certResult?.role || certResult?.course || "";

  return (
    <div className="verify-page">
      <div className="verify-card">
        {/* Header Icon & Title */}
        <div className="verify-brand-icon">
          <Award size={30} />
        </div>

        <h1 className="verify-title">Certificate Verification</h1>
        <p className="verify-subtitle">
          Enter a ClickUdaan Certificate ID to verify official internship and program credentials.
        </p>

        {/* Certificate ID Search Form */}
        <form onSubmit={handleCertSearch} className="verify-search-form">
          <input
            type="text"
            aria-label="Certificate ID"
            placeholder="Enter Certificate ID"
            value={certInput}
            onChange={(e) => setCertInput(e.target.value)}
            className="verify-search-input"
            autoComplete="off"
            required
          />
          <button type="submit" className="verify-submit-button">
            <span className="flex items-center gap-1.5">
              <Search size={15} /> Verify Certificate
            </span>
          </button>
        </form>

        {certError && (
          <div
            role="alert"
            className="mt-5 max-w-[600px] mx-auto p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm rounded-xl flex items-center gap-2.5 text-left"
          >
            <AlertCircle size={18} className="shrink-0 text-red-600" />
            <span className="font-medium">{certError}</span>
          </div>
        )}

        {/* Verified Result Card */}
        {certResult && (
          <div className="verify-result-card">
            {/* 1. Verification Status Header */}
            <div className="verify-result-header">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold tracking-wider uppercase shadow-xs w-fit">
                  <CheckCircle size={14} /> DATA VERIFIED
                </span>
                <span className="text-xs sm:text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                  <ShieldCheck size={15} className="text-emerald-600 shrink-0" />
                  {secondaryStatusText}
                </span>
              </div>

              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Certificate ID:
                </span>
                <span className="font-mono text-xs sm:text-sm font-bold text-[#172554]">
                  {displayCertId}
                </span>
              </div>
            </div>

            {/* 2. Student Information Section */}
            <div className="p-5 sm:p-7 border-b border-slate-200">
              <div className="flex flex-col-reverse sm:flex-row sm:items-start sm:justify-between gap-6">
                {/* Left Column: Student Details */}
                <div className="flex-1 min-w-0">
                  <div className="mb-5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Student Information
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight break-words">
                      {studentName}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3.5 text-sm">
                    {certResult.email && (
                      <div className="border-b border-slate-100 pb-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-0.5">
                          <Mail size={12} className="text-slate-400" /> Email Address
                        </div>
                        <div className="font-semibold text-slate-900 break-all">
                          {certResult.email}
                        </div>
                      </div>
                    )}

                    {certResult.phone && (
                      <div className="border-b border-slate-100 pb-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-0.5">
                          <Phone size={12} className="text-slate-400" /> Mobile Number
                        </div>
                        <div className="font-semibold text-slate-900">{certResult.phone}</div>
                      </div>
                    )}

                    {displayRole && (
                      <div className="border-b border-slate-100 pb-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-0.5">
                          <Briefcase size={12} className="text-slate-400" /> Internship Role
                        </div>
                        <div className="font-semibold text-slate-900">{displayRole}</div>
                      </div>
                    )}

                    {certResult.duration && (
                      <div className="border-b border-slate-100 pb-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-0.5">
                          <Clock size={12} className="text-slate-400" /> Internship Duration
                        </div>
                        <div className="font-semibold text-slate-900">{certResult.duration}</div>
                      </div>
                    )}

                    {certResult.startDate && (
                      <div className="border-b border-slate-100 pb-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-0.5">
                          <Calendar size={12} className="text-slate-400" /> Internship Start Date
                        </div>
                        <div className="font-semibold text-slate-900">{certResult.startDate}</div>
                      </div>
                    )}

                    {certResult.endDate && (
                      <div className="border-b border-slate-100 pb-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-0.5">
                          <Calendar size={12} className="text-slate-400" /> Internship End Date
                        </div>
                        <div className="font-semibold text-slate-900">{certResult.endDate}</div>
                      </div>
                    )}

                    <div className="border-b border-slate-100 pb-2.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
                        Internship Status
                      </div>
                      <div>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${isCompleted
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                        >
                          {certResult.internshipStatus || "Completed"}
                        </span>
                      </div>
                    </div>

                    {certResult.issueDate && (
                      <div className="border-b border-slate-100 pb-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
                          Certificate Issued
                        </div>
                        <div className="font-semibold text-slate-900">{certResult.issueDate}</div>
                      </div>
                    )}

                    {certResult.college && (
                      <div className="border-b border-slate-100 pb-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
                          College / Institution
                        </div>
                        <div className="font-semibold text-slate-900">{certResult.college}</div>
                      </div>
                    )}

                    {certResult.coursepartner && (
                      <div className="border-b border-slate-100 pb-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
                          Program Partner
                        </div>
                        <div className="font-semibold text-slate-900">
                          {certResult.coursepartner}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Top-Right on Desktop / Clean Top on Mobile: Student Profile Photo */}
                {certResult.profileImageUrl && (
                  <div className="shrink-0 self-start sm:self-start">
                    <div className="w-28 h-32 sm:w-32 sm:h-36 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm">
                      {!profileImgError ? (
                        <img
                          src={certResult.profileImageUrl}
                          alt={`${studentName} profile`}
                          onError={() => setProfileImgError(true)}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-100 text-[#172554] font-bold text-xl">
                          {getInitials(studentName)}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 3. Internship Certificate Image Section */}
            {certResult.certificateImageUrl && (
              <div className="p-5 sm:p-7 border-b border-slate-200 bg-slate-50/40">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-[#172554] m-0">
                      Internship Certificate
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 m-0">
                      Click the certificate to view the full-size image
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsLightboxOpen(true)}
                      className="verify-secondary-button"
                    >
                      <Maximize2 size={14} /> View Full Size
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadPDF}
                      disabled={isDownloading}
                      className="verify-submit-button"
                      style={{ padding: "10px 18px", fontSize: "0.8125rem" }}
                    >
                      <Download size={14} />
                      {isDownloading ? "Generating PDF..." : "Download Certificate"}
                    </button>
                  </div>
                </div>

                {certImgError ? (
                  <div className="p-6 bg-white border border-slate-200 rounded-xl text-center">
                    <AlertCircle size={24} className="text-amber-600 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-800 mb-1">
                      Unable to preview certificate image directly
                    </p>
                    <a
                      href={certResult.certificateImageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#172554] hover:underline mt-1"
                    >
                      Open Certificate Image <ExternalLink size={13} />
                    </a>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsLightboxOpen(true)}
                    className="verify-cert-image-frame cursor-zoom-in block w-full text-left focus:outline-none focus:ring-2 focus:ring-[#172554]"
                    aria-label="View full-size internship certificate"
                  >
                    {!certImgLoaded && (
                      <div className="text-xs text-slate-400 py-6 text-center">
                        Loading certificate image...
                      </div>
                    )}
                    <img
                      src={certResult.certificateImageUrl}
                      alt={`Internship Certificate for ${studentName}`}
                      onLoad={() => setCertImgLoaded(true)}
                      onError={() => setCertImgError(true)}
                    />
                  </button>
                )}
              </div>
            )}

            {/* 4. Company Best Wishes Message */}
            {isCompleted && (
              <div className="p-5 sm:p-7 bg-white">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
                  <h4 className="text-sm sm:text-base font-bold text-[#172554] mb-2.5">
                    Congratulations, {studentName}!
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-3">
                    We sincerely appreciate your dedication, hard work, and contribution during your
                    internship at ClickUdaan. Your enthusiasm for learning and commitment to
                    professional growth have been commendable.
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-4">
                    We wish you continued success in your career and hope you achieve great
                    milestones in your professional journey.
                  </p>
                  <div className="text-xs sm:text-sm font-semibold text-slate-900">
                    <div>Best Wishes,</div>
                    <div className="text-[#172554] font-bold">Team ClickUdaan</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full-size Certificate Lightbox Modal */}
      {isLightboxOpen && certResult?.certificateImageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-size Internship Certificate"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-[#172554] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-bold truncate">
                  Internship Certificate — {studentName}
                </h3>
                <p className="text-[11px] text-slate-300 font-mono truncate">{displayCertId}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={certResult.certificateImageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1 transition"
                >
                  <ExternalLink size={13} /> Open Tab
                </a>
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(false)}
                  aria-label="Close full-size certificate view"
                  className="p-1.5 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4 sm:p-6 bg-slate-100 flex items-center justify-center">
              <img
                src={certResult.certificateImageUrl}
                alt={`Full-size Internship Certificate for ${studentName}`}
                className="max-w-full max-h-[78vh] w-auto h-auto object-contain rounded-lg shadow-md border border-slate-200 bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CertificateVerification;
