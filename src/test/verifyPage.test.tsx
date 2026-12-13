import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CertificateVerification from "../verify";

describe("CertificateVerification Page (Frontend-Only)", () => {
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

  it("verifies CU/2026/MSH/WD locally without calling any API and renders full details", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    render(
      <MemoryRouter initialEntries={["/verify"]}>
        <CertificateVerification />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/certificate id/i), {
      target: { value: "  CU/2026/MSH/WD  " },
    });
    fireEvent.click(screen.getByRole("button", { name: /verify certificate/i }));

    expect(fetchSpy).not.toHaveBeenCalled();

    expect(screen.getByText("DATA VERIFIED")).toBeInTheDocument();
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
    expect(profileImg.src).toBe(
      "https://res.cloudinary.com/dt65ueffi/image/upload/v1797063547/WhatsApp_Image_2026-12-12_at_13.48.12_cz1gbi.jpg"
    );

    expect(screen.getByRole("heading", { name: "Internship Certificate" })).toBeInTheDocument();
    const certImg = screen.getByAltText(
      "Internship Certificate for Mani Shankar Himanshu"
    ) as HTMLImageElement;
    expect(certImg.src).toBe(
      "https://res.cloudinary.com/dt65ueffi/image/upload/v1797063534/Screenshot_2026-12-12_134835_ltklot.png"
    );

    expect(screen.getByText("Congratulations, Mani Shankar Himanshu!")).toBeInTheDocument();
    expect(screen.getByText("Team ClickUdaan")).toBeInTheDocument();

    // Clicking certificate opens full-size lightbox
    fireEvent.click(screen.getByLabelText("View full-size internship certificate"));
    expect(screen.getByRole("dialog", { name: "Full-size Internship Certificate" })).toBeInTheDocument();
  });

  it("verifies CU/2026/AP/WD (Ankur Pathak) locally without calling any API", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    render(
      <MemoryRouter initialEntries={["/verify?id=CU%2F2026%2FAP%2FWD"]}>
        <CertificateVerification />
      </MemoryRouter>
    );

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(screen.getByText("DATA VERIFIED")).toBeInTheDocument();
    expect(screen.getByText("CU/2026/AP/WD")).toBeInTheDocument();
    expect(screen.getByText("Ankur Pathak")).toBeInTheDocument();
    expect(screen.getByText("ankur96082@gmail.com")).toBeInTheDocument();
    expect(screen.getByText("9608228891")).toBeInTheDocument();
    expect(screen.getByText("Web Designer")).toBeInTheDocument();

    const profileImg = screen.getByAltText("Ankur Pathak profile") as HTMLImageElement;
    expect(profileImg.src).toBe(
      "https://res.cloudinary.com/dt65ueffi/image/upload/v1797147284/WhatsApp_Image_2026-12-13_at_12.00.42_uqwxjf.jpg"
    );

    const certImg = screen.getByAltText("Internship Certificate for Ankur Pathak") as HTMLImageElement;
    expect(certImg.src).toBe(
      "https://res.cloudinary.com/dt65ueffi/image/upload/v1797147314/Ankur_Pathak_Internship_Certificate_agp2op.jpg"
    );
  });

  it("shows Certificate Not Found for unmatched IDs without calling any API", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    render(
      <MemoryRouter initialEntries={["/verify"]}>
        <CertificateVerification />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/certificate id/i), {
      target: { value: "CU-9999-UNKNOWN" },
    });
    fireEvent.click(screen.getByRole("button", { name: /verify certificate/i }));

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(screen.getByText("Certificate Not Found")).toBeInTheDocument();
    expect(screen.queryByText("DATA VERIFIED")).not.toBeInTheDocument();
  });
});
