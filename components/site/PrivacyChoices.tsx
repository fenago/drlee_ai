"use client";

/** Opens the yes or no about measuring visits. The panel itself lives in public/track.js. */
export default function PrivacyChoices() {
  return (
    <button type="button" onClick={() => (window as Window & { privacyChoices?: () => void }).privacyChoices?.()} className="min-h-[40px] underline underline-offset-4 hover:text-aqua">
      Privacy choices
    </button>
  );
}
