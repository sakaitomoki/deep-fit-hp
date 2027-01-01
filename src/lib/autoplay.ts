/** Starts a silent background video. `onBlocked` runs when the phone refuses autoplay (e.g. iPhone Low Power Mode). */
export function playSilently(video: HTMLVideoElement, onBlocked: () => void) {
  // React sets only the muted property; Safari also wants the attribute before it allows autoplay.
  video.defaultMuted = true;
  video.muted = true;
  video.play().catch((error: DOMException) => { if (error.name === "NotAllowedError") onBlocked(); });
}
