// Confetti burst shown when the LINE booking dialog opens (same physics as the Tsukaguchi site).
const PALETTE = ["#F5BC00", "#0067C5", "#D1126E", "#FFFFFF", "#22242A"];
const DURATION = 4000;

export function launchConfetti(host: HTMLElement, origin: { x: number; y: number }): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const width = window.innerWidth;
  const height = window.innerHeight;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.className = "line-dialog-confetti";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.scale(ratio, ratio);
  host.append(canvas);

  const pieces = Array.from({ length: width < 768 ? 150 : 280 }, (_, index) => {
    // 0: the pressed button, 1: bottom left corner, 2: bottom right corner.
    const source = index % 14 < 5 ? 0 : index % 14 < 9 ? 1 : 2;
    const fromTop = source === 0 && origin.y < height * 0.35;
    return {
      x: source === 0 ? origin.x : source === 1 ? 0 : width,
      y: source === 0 ? origin.y : height,
      vx: source === 0 ? (Math.random() - 0.5) * 920 : (source === 1 ? 1 : -1) * (140 + Math.random() * 650),
      vy: fromTop ? 90 + Math.random() * 240 : -(380 + Math.random() * (source === 0 ? 480 : 650)),
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 16,
      width: 6 + Math.random() * 9,
      height: 8 + Math.random() * 10,
      shape: index % 3,
      color: PALETTE[index % PALETTE.length],
    };
  });

  let frame = 0;
  let elapsed = 0;
  let last: number | null = null;
  const stop = () => { cancelAnimationFrame(frame); canvas.remove(); };
  const draw = (now: number) => {
    const dt = last === null ? 0 : Math.min(now - last, 64);
    last = now;
    elapsed += dt;
    if (elapsed >= DURATION) { stop(); return; }
    const seconds = dt / 1000;
    context.clearRect(0, 0, width, height);
    context.globalAlpha = Math.min(1, (DURATION - elapsed) / 900);
    pieces.forEach((piece) => {
      piece.vy += 430 * seconds;
      piece.vx *= Math.pow(0.992, seconds * 60);
      piece.x += piece.vx * seconds;
      piece.y += piece.vy * seconds;
      piece.rotation += piece.spin * seconds;
      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.rotation);
      context.fillStyle = piece.color;
      if (piece.shape === 2) { context.beginPath(); context.arc(0, 0, piece.width / 2, 0, Math.PI * 2); context.fill(); }
      else if (piece.shape === 1) context.fillRect(-3, -piece.height, 6, piece.height * 2);
      else context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
      context.restore();
    });
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
  return stop;
}
