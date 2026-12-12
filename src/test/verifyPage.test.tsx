import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CertificateVerification from "../verify";

describe("CertificateVerification Page", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("removes the Email OTP option and displays Certificate ID search as primary", () => {
    render(
      <MemoryRouter initialEntries={["/verify"]}>
        <CertificateVerification />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: /certificate verification/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/certificate id/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /verify certificate/i })).toBeInTheDocument();

    expect(screen.queryByText(/using email otp/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/send verification otp/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/by certificate id/i)).not.toBeInTheDocument();
  });

  it("displays full verification result, student photo, certificate image, and best wishes for Mani Shankar Himanshu", async () => {
    const mockCertificate = {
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
      certificateImageUrl:
        "https://res.cloudinary.com/dt65ueffi/image/upload/v1797063534/Screenshot_2026-12-12_134835_ltklot.png",
      profileImageUrl:
        "https://res.cloudinary.com/dt65ueffi/image/upload/v1797063547/WhatsApp_Image_2026-12-12_at_13.48.12_cz1gbi.jpg",
    };

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ found: true, certificate: mockCertificate }),
    } as Response);

    render(
      <MemoryRouter initialEntries={["/verify"]}>
        <CertificateVerification />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/certificate id/i), {
      target: { value: "CU/2026/MSH/WD" },
    });
    fireEvent.click(screen.getByRole("button", { name: /verify certificate/i }));

    await waitFor(() => {
      expect(screen.getByText("DATA VERIFIED")).toBeInTheDocument();
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/certificates/verify?query=CU%2F2026%2FMSH%2FWD"
    );

    expect(screen.getByText("Internship Successfully Completed")).toBeInTheDocument();
    expect(screen.getByText("CU/2026/MSH/WD")).toBeInTheDocument();
    expect(screen.getByText("Mani Shankar Himanshu")).toBeInTheDocument();
    expect(screen.getByText("manishankarhimanshu@gmail.com")).toBeInTheDocument();
    expect(screen.getByText("8789681049")).toBeInTheDocument();
    expect(screen.getByText("Web Developer")).toBeInTheDocument();
    expect(screen.getByText("3 Months")).toBeInTheDocument();
    expect(screen.getByText("1 June 2026")).toBeInTheDocument();
    expect(screen.getByText("31 August 2026")).toBeInTheDocument();
    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(screen.getByText("7 September 2026")).toBeInTheDocument();

    const profileImg = screen.getByAltText("Mani Shankar Himanshu profile") as HTMLImageElement;
    expect(profileImg.src).toBe(mockCertificate.profileImageUrl);

    expect(screen.getByRole("heading", { name: "Internship Certificate" })).toBeInTheDocument();
    const certImg = screen.getByAltText(
      "Internship Certificate for Mani Shankar Himanshu"
    ) as HTMLImageElement;
    expect(certImg.src).toBe(mockCertificate.certificateImageUrl);

    expect(screen.getByText("Congratulations, Mani Shankar Himanshu!")).toBeInTheDocument();
    expect(screen.getByText("Team ClickUdaan")).toBeInTheDocument();

    // Clicking certificate opens full-size lightbox
    fireEvent.click(screen.getByLabelText("View full-size internship certificate"));
    expect(screen.getByRole("dialog", { name: "Full-size Internship Certificate" })).toBeInTheDocument();
  });

  it("verifies legacy certificates without profile photo cleanly", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        found: true,
        certificate: {
          studentName: "Simran",
          email: "rajputsimran2428@gmail.com",
          course: "Web Development Internship",
          duration: "2 Months",
          issueDate: "01 Jan 2026",
          issuedBy: "ClickUdaan (By Vabit Digify Media Pvt Ltd)",
          certificateId: "CU-WD-2026-076",
          verificationNumber: "CU-WD-2026-076",
          internshipStatus: "Completed",
          college: "IB College Panipat",
        },
      }),
    } as Response);

    render(
      <MemoryRouter initialEntries={["/verify?id=CU-WD-2026-076"]}>
        <CertificateVerification />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("DATA VERIFIED")).toBeInTheDocument();
    });

    expect(screen.getByText("Simran")).toBeInTheDocument();
    expect(screen.getByText("CU-WD-2026-076")).toBeInTheDocument();
    expect(screen.getByText("IB College Panipat")).toBeInTheDocument();
    expect(screen.queryByAltText(/profile/i)).not.toBeInTheDocument();
  });
});
