"use client";

import { useRouter } from "next/navigation";
import type QrScanner from "qr-scanner";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { AlertIcon } from "@/components/ui/icons";
import { parseToyLink } from "@/lib/validation/toy";

type Status = "idle" | "starting" | "scanning" | "wrong-code" | "opening" | "denied" | "no-camera";

// What we tell the family in each state; idle and scanning say nothing.
const MESSAGES: Partial<Record<Status, string>> = {
  starting: "Opening your camera…",
  "wrong-code": "This isn't a ShareParty toy code. Point the camera at the QR code on the lid.",
  opening: "Found it. Opening the toy…",
  denied:
    "We couldn't use your camera. Allow camera access in your browser settings, or use your phone's camera app.",
  "no-camera": "We couldn't find a camera on this device. Use your phone's camera app to scan the lid.",
};

const ERRORS: Status[] = ["wrong-code", "denied", "no-camera"];

type QrScanProps = {
  label: string;
  variant: "primary" | "secondary";
};

/** Opens the camera in the page, reads a toy's QR code and goes to its page. */
export function QrScan({ label, variant }: QrScanProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  const cameraOn = status === "starting" || status === "scanning" || status === "wrong-code";
  const message = MESSAGES[status];
  const isError = ERRORS.includes(status);

  // Release the camera when the family leaves the page.
  useEffect(() => () => scannerRef.current?.destroy(), []);

  function stop() {
    scannerRef.current?.destroy();
    scannerRef.current = null;
    setStatus("idle");
  }

  async function start() {
    setStatus("starting");

    // Loaded on tap, so pages without a scan stay light.
    const { default: Scanner } = await import("qr-scanner");

    const video = videoRef.current;
    if (!video || !(await Scanner.hasCamera())) {
      setStatus("no-camera");
      return;
    }

    const scanner = new Scanner(
      video,
      ({ data }) => {
        // Only follow links to toy pages on this site.
        const code = parseToyLink(data, window.location.host);
        if (!code) {
          setStatus("wrong-code");
          return;
        }
        scanner.stop();
        setStatus("opening");
        router.push(`/toy/${code}`);
      },
      { returnDetailedScanResult: true, preferredCamera: "environment", maxScansPerSecond: 5 },
    );
    scannerRef.current = scanner;

    try {
      await scanner.start();
      setStatus("scanning");
    } catch {
      // Permission refused, or the camera is busy in another app.
      scanner.destroy();
      scannerRef.current = null;
      setStatus("denied");
    }
  }

  return (
    <div>
      {/* Kept in the DOM so the scanner has a video to attach to. */}
      <div
        hidden={!cameraOn}
        className="relative mb-6 aspect-square w-full max-w-80 overflow-hidden rounded-panel bg-forest"
      >
        <video ref={videoRef} muted playsInline className="size-full object-cover" />
        {/* Aiming frame: Paper edge with a Forest ring, visible on light or dark */}
        <div aria-hidden="true" className="absolute inset-[18%] rounded-sp border-2 border-paper ring-2 ring-forest/60" />
      </div>

      {cameraOn ? (
        <Button variant="secondary" onClick={stop}>
          Stop scanning
        </Button>
      ) : (
        <Button variant={variant} onClick={start} disabled={status === "opening"}>
          {label}
        </Button>
      )}

      {/* Announced to screen readers as it changes. */}
      <p
        role="status"
        className={`mt-4 flex gap-2 text-small empty:mt-0 ${isError ? "text-rust" : "text-moss"}`}
      >
        {isError && <AlertIcon className="size-5 shrink-0" />}
        {message}
      </p>

      <p className="mt-2 text-small text-moss">
        No camera here? Use your phone&rsquo;s camera app to scan the code on the lid.
      </p>
    </div>
  );
}
