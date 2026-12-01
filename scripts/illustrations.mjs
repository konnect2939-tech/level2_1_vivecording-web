// 인라인 SVG: 아이콘 + 평점 스탬프 (일러스트는 images/ 의 제공 이미지 사용)
// 팔레트: CLAUDE.md 5색 + 크림만 사용
export const C = {
  cream: "#F3E9D2",
  choc: "#3B2A20",
  mustard: "#E8A33D",
  burnt: "#D9622B",
  rose: "#D97B8F",
  teal: "#2A7F7A",
};

// 스탬프 테두리 (톱니 원형)
export function stampShape(fill = C.mustard) {
  const n = 28, R = 48, r = 43;
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const rad = i % 2 ? r : R;
    return `${(50 + Math.cos(a) * rad).toFixed(1)},${(50 + Math.sin(a) * rad).toFixed(1)}`;
  }).join(" ");
  return `<svg aria-hidden="true" focusable="false" class="absolute inset-0 size-full" viewBox="0 0 100 100"><polygon points="${pts}" fill="${fill}" stroke="${C.choc}" stroke-width="2"/><circle cx="50" cy="50" r="36" fill="none" stroke="${C.choc}" stroke-width="1.5" stroke-dasharray="3 3"/></svg>`;
}

const svg = (body, cls = "size-5") =>
  `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const icon = {
  calendar: svg(`<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>`),
  phone: svg(`<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>`),
  pin: svg(`<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>`),
  clock: svg(`<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>`),
  insta: svg(`<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/>`),
  copy: svg(`<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>`, "size-4"),
  train: svg(`<rect x="5" y="3.5" width="14" height="14" rx="3.5"/><path d="M5 11h14M9 21l1.5-3.5M15 21l-1.5-3.5"/><circle cx="9" cy="14.3" r=".8" fill="currentColor"/><circle cx="15" cy="14.3" r=".8" fill="currentColor"/>`, "size-6"),
  door: svg(`<path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21M3.5 21h17"/><circle cx="14.5" cy="12.5" r=".9" fill="currentColor"/>`, "size-6"),
  shop: svg(`<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12.5V20h13v-7.5M10 20v-4.5h4V20"/>`, "size-6"),
};
