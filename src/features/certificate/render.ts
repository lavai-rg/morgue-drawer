import {
  SKULL_CY,
  TITLE_DIVIDER_Y,
  type CertificateLayout,
  type LayoutLine,
  type LineRole,
} from "./layout";

const SERIF = 'Georgia, "Times New Roman", Times, serif';

// Palette from .kiro/steering/design-system.md.
const STEEL = "#12161a";
const PANEL = "#1c2228";
const GLOW = "#9be3c1";
const TEXT = "#e6ecf1";
const ZOMBIE = "#c25b5b";

const ROLE_STYLE: Record<LineRole, { color: string; weight: string; italic?: boolean }> = {
  title: { color: GLOW, weight: "bold" },
  label: { color: "#b8c4cd", weight: "normal", italic: true },
  name: { color: TEXT, weight: "bold" },
  body: { color: TEXT, weight: "normal" },
  cause: { color: ZOMBIE, weight: "normal", italic: true },
  signature: { color: GLOW, weight: "normal", italic: true },
};

function drawSkull(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.save();
  ctx.fillStyle = GLOW;
  ctx.strokeStyle = GLOW;
  ctx.lineWidth = 3;
  // Cranium and jaw.
  ctx.beginPath();
  ctx.arc(cx, cy, 34, Math.PI, 0);
  ctx.lineTo(cx + 34, cy + 12);
  ctx.lineTo(cx + 20, cy + 18);
  ctx.lineTo(cx + 20, cy + 34);
  ctx.lineTo(cx - 20, cy + 34);
  ctx.lineTo(cx - 20, cy + 18);
  ctx.lineTo(cx - 34, cy + 12);
  ctx.closePath();
  ctx.fill();
  // Eye sockets and nose.
  ctx.fillStyle = PANEL;
  ctx.beginPath();
  ctx.arc(cx - 14, cy, 8, 0, Math.PI * 2);
  ctx.arc(cx + 14, cy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx, cy + 8);
  ctx.lineTo(cx - 5, cy + 20);
  ctx.lineTo(cx + 5, cy + 20);
  ctx.closePath();
  ctx.fill();
  // Teeth.
  ctx.strokeStyle = PANEL;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const dx of [-10, 0, 10]) {
    ctx.moveTo(cx + dx, cy + 26);
    ctx.lineTo(cx + dx, cy + 34);
  }
  ctx.stroke();
  ctx.restore();
}

function drawLine(ctx: CanvasRenderingContext2D, line: LayoutLine): void {
  const style = ROLE_STYLE[line.role];
  ctx.font = `${style.italic ? "italic " : ""}${style.weight} ${line.size}px ${SERIF}`;
  ctx.fillStyle = style.color;
  ctx.textAlign = line.align;
  ctx.textBaseline = "alphabetic";
  // Only fillText: user text is never parsed as markup.
  ctx.fillText(line.text, line.x, line.y, line.role === "name" ? 960 : 1040);
}

export function renderCertificate(layout: CertificateLayout): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = layout.width;
      canvas.height = layout.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas 2D context is not available"));
        return;
      }
      const { width: w, height: h } = layout;

      // Dark steel backdrop.
      ctx.fillStyle = STEEL;
      ctx.fillRect(0, 0, w, h);

      // Aged paper card with a soft vignette.
      const card = ctx.createRadialGradient(w / 2, h / 2, 120, w / 2, h / 2, 700);
      card.addColorStop(0, "#232b32");
      card.addColorStop(1, PANEL);
      ctx.fillStyle = card;
      ctx.fillRect(30, 30, w - 60, h - 60);

      // Double border.
      ctx.strokeStyle = GLOW;
      ctx.lineWidth = 4;
      ctx.strokeRect(50, 50, w - 100, h - 100);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(64, 64, w - 128, h - 128);

      // Corner ticks.
      ctx.beginPath();
      for (const [x, y, dx, dy] of [
        [64, 64, 1, 1],
        [w - 64, 64, -1, 1],
        [64, h - 64, 1, -1],
        [w - 64, h - 64, -1, -1],
      ] as const) {
        ctx.moveTo(x + dx * 30, y + dy * 12);
        ctx.lineTo(x + dx * 12, y + dy * 12);
        ctx.lineTo(x + dx * 12, y + dy * 30);
      }
      ctx.stroke();

      drawSkull(ctx, w / 2, SKULL_CY);

      // Divider under the title.
      ctx.strokeStyle = GLOW;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 200, TITLE_DIVIDER_Y);
      ctx.lineTo(w / 2 + 200, TITLE_DIVIDER_Y);
      ctx.stroke();

      for (const line of layout.lines) drawLine(ctx, line);

      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas toBlob returned null: could not encode PNG"));
      }, "image/png");
    } catch (err) {
      reject(err instanceof Error ? err : new Error(String(err)));
    }
  });
}
