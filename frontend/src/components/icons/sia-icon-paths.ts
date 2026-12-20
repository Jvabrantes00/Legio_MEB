type IconElement =
  | { type: "path"; d: string; destaque?: boolean; check?: boolean }
  | { type: "circle"; cx: number; cy: number; r: number; destaque?: boolean }
  | { type: "rect"; x: number; y: number; width: number; height: number; rx: number; destaque?: boolean };

export const siaIconPaths = {
  inicio: [
    { type: "path", d: "M4 10.2 12 4l8 6.2V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" },
    { type: "path", d: "M10 20.5v-5a2 2 0 0 1 4 0v5", destaque: true },
  ],
  alpinistas: [
    { type: "circle", cx: 12, cy: 8, r: 3.5, destaque: true },
    { type: "path", d: "M5 20c.9-3.7 3.6-5.8 7-5.8s6.1 2.1 7 5.8" },
  ],
  encontros: [
    { type: "path", d: "M2.5 20 9.5 8.5l3.6 5.6 2.4-3.6L21.5 20z" },
    { type: "path", d: "M15.5 10.5V3.5" },
    { type: "path", d: "M15.5 3.5h4l-1.2 1.6 1.2 1.6h-4z", destaque: true },
  ],
  calendario: [
    { type: "rect", x: 3.5, y: 5, width: 17, height: 15.5, rx: 3 },
    { type: "path", d: "M3.5 10h17M8.5 3v4M15.5 3v4" },
    { type: "circle", cx: 15.5, cy: 15, r: 1.8, destaque: true },
  ],
  equipes: [
    { type: "circle", cx: 12, cy: 7.5, r: 2.8, destaque: true },
    { type: "path", d: "M7.2 18.5c.6-2.9 2.5-4.6 4.8-4.6s4.2 1.7 4.8 4.6" },
    { type: "circle", cx: 5.5, cy: 10, r: 2 },
    { type: "circle", cx: 18.5, cy: 10, r: 2 },
    { type: "path", d: "M2.5 18c.3-1.7 1.2-3 2.6-3.5M21.5 18c-.3-1.7-1.2-3-2.6-3.5" },
  ],
  formacao: [
    { type: "path", d: "M12 6.5C10.2 5 7.6 4.5 4 4.8v13.4c3.6-.3 6.2.2 8 1.8 1.8-1.6 4.4-2.1 8-1.8V4.8c-3.6-.3-6.2.2-8 1.7z" },
    { type: "path", d: "M12 6.5V20" },
    { type: "path", d: "M15 4.4v5l1.5-1.1L18 9.4v-5", destaque: true },
  ],
  quadrante: [
    { type: "rect", x: 4, y: 4, width: 7, height: 7, rx: 2 },
    { type: "rect", x: 13, y: 4, width: 7, height: 7, rx: 2 },
    { type: "rect", x: 4, y: 13, width: 7, height: 7, rx: 2 },
    { type: "rect", x: 13, y: 13, width: 7, height: 7, rx: 2, destaque: true },
  ],
  preencontro: [
    { type: "rect", x: 5, y: 4.5, width: 14, height: 16, rx: 2.5 },
    { type: "path", d: "M9 3h6v3H9z" },
    { type: "circle", cx: 12, cy: 13.2, r: 3.6, destaque: true },
    { type: "path", d: "M10.4 13.3l1.1 1.1 2.2-2.3", check: true },
  ],
  ficha: [
    { type: "path", d: "M6.5 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.5z" },
    { type: "path", d: "M13.5 3.5V8H18z", destaque: true },
    { type: "path", d: "M8.5 12.5h7M8.5 16h5" },
  ],
  convites: [
    { type: "rect", x: 3, y: 6, width: 18, height: 13, rx: 2.5 },
    { type: "path", d: "m3.5 7.5 8.5 6 8.5-6" },
    { type: "path", d: "M12 16.6c-1.3-.9-2.2-1.6-2.2-2.5 0-.6.5-1.1 1.1-1.1.5 0 .9.3 1.1.6.2-.3.6-.6 1.1-.6.6 0 1.1.5 1.1 1.1 0 .9-.9 1.6-2.2 2.5z", destaque: true },
  ],
  musica: [
    { type: "path", d: "M9.5 17.5V5.5l10-2v12" },
    { type: "circle", cx: 7, cy: 17.5, r: 2.5, destaque: true },
    { type: "circle", cx: 17, cy: 15.5, r: 2.5, destaque: true },
  ],
  galeria: [
    { type: "rect", x: 3, y: 4.5, width: 18, height: 15, rx: 2.5 },
    { type: "path", d: "m3.5 17 5-5 4 4 2.5-2.5 5.5 5" },
    { type: "circle", cx: 15.5, cy: 9, r: 1.8, destaque: true },
  ],
  materiais: [
    { type: "path", d: "M3.5 8 12 3.5 20.5 8v8.5L12 21l-8.5-4.5z" },
    { type: "path", d: "M3.5 8 12 12.5 20.5 8M12 12.5V21" },
    { type: "path", d: "M7.4 5.8 9.6 4.6l8.4 4.5-2.2 1.2z", destaque: true },
    { type: "path", d: "M15.8 10.3v3.2" },
  ],
  liturgia: [
    { type: "path", d: "M12 3v18M7 8.5h10" },
    { type: "circle", cx: 12, cy: 8.5, r: 1.6, destaque: true },
    { type: "path", d: "M5 21h14" },
  ],
  acaosocial: [
    { type: "path", d: "M12 11.2c-2-1.4-3.4-2.6-3.4-4.1 0-1.1.9-2 2-2 .6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8 1.1 0 2 .9 2 2 0 1.5-1.4 2.7-3.4 4.1z", destaque: true },
    { type: "path", d: "M3 14.5h2.5l3 2.5h4.5a1.5 1.5 0 0 0 0-3H10" },
    { type: "path", d: "M13 14h3.5l3.5-2.5 1 1.3-4.5 4.2H12M3 20h3" },
  ],
  eventos: [
    { type: "path", d: "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.2a2.8 2.8 0 0 0 0 5.6V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.2a2.8 2.8 0 0 0 0-5.6z" },
    { type: "path", d: "m12 8.6 1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z", destaque: true },
  ],
  ajustes: [
    { type: "path", d: "M4 7h9M17 7h3M4 17h3M11 17h9" },
    { type: "circle", cx: 15, cy: 7, r: 2, destaque: true },
    { type: "circle", cx: 9, cy: 17, r: 2 },
  ],
  sair: [
    { type: "path", d: "M14 4h3.5A1.5 1.5 0 0 1 19 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14" },
    { type: "path", d: "M10 8l-4 4 4 4M6 12h9" },
  ],
} satisfies Record<string, IconElement[]>;

export type SiaIconName = keyof typeof siaIconPaths;
export type SiaIconElement = IconElement;
