// 仕様: 全体

/** 自前の線のアイコン。`box` は、線を描いた升目の大きさ */
const ICONS = {
  brand: { box: 16, paths: ["M4 4l-3 4 3 4M12 4l3 4-3 4M9.5 2.5l-3 11"] },
  search: {
    box: 16,
    paths: ["M11.5 7a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0zM10.5 10.5L14 14"],
  },
  right: { box: 16, paths: ["M6 4l4 4-4 4"] },
  down: { box: 16, paths: ["M4 6l4 4 4-4"] },
  close: { box: 16, paths: ["M4 4l8 8M12 4l-8 8"] },
  branch: {
    box: 16,
    paths: [
      "M5.5 3.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM5.5 12.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM13.5 5.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z",
      "M4 5v6M12 7c0 3-4 2.5-8 4",
    ],
  },
  error: {
    box: 16,
    paths: ["M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0zM6 6l4 4M10 6l-4 4"],
  },
  warning: { box: 16, paths: ["M8 2.5l6 11H2zM8 6.5v3.5M8 11.2v1"] },
  files: { box: 24, paths: ["M7 3h7l4 4v11H7z", "M14 3v4h4M4 7v14h11"] },
  repository: {
    box: 24,
    paths: [
      "M8 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM8 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0z",
      "M6 7v10M18 10c0 4-6 3-11 7",
    ],
  },
  settings: {
    box: 24,
    paths: [
      "M18.6 10.2h2.6v3.6h-2.6l-.7 1.6 1.9 1.9-2.5 2.5-1.9-1.9-1.6.7v2.6h-3.6v-2.6l-1.6-.7-1.9 1.9-2.5-2.5 1.9-1.9-.7-1.6H2.8v-3.6h2.6l.7-1.6-1.9-1.9 2.5-2.5 1.9 1.9 1.6-.7V2.8h3.6v2.6l1.6.7 1.9-1.9 2.5 2.5-1.9 1.9z",
      "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
    ],
  },
  /** 四角4つのうち1つだけを、ひし形にして外す */
  extensions: {
    box: 24,
    paths: [
      "M4 5.5h6.5V12H4zM4 12h6.5v6.5H4zM10.5 12H17v6.5h-6.5z",
      "M17 2.8l3.7 3.7-3.7 3.7-3.7-3.7z",
    ],
  },
  clock: {
    box: 16,
    paths: ["M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0zM8 4.5V8l2.5 1.7"],
  },
  people: {
    box: 16,
    paths: [
      "M8.3 5a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0zM1.8 13c.2-2.7 1.8-4.2 4.2-4.2s4 1.5 4.2 4.2",
      "M10.5 2.9a2.3 2.3 0 0 1 0 4.2M11.8 9.2c1.5.6 2.3 1.9 2.4 3.8",
    ],
  },
  link: {
    box: 16,
    paths: ["M6.5 3H3v10h10V9.5M9.5 2.5h4v4M13.2 2.8L7.5 8.5"],
  },
  play: { box: 16, paths: ["M4.5 2.8v10.4l8.2-5.2z"] },
  filter: { box: 16, paths: ["M2 3.5h12L9.5 9v4l-3-1.5V9z"] },
  menu: { box: 24, paths: ["M4 7h16M4 12h16M4 17h16"] },
} as const;

export type IconName = keyof typeof ICONS;

type Props = { name: IconName; size?: number; className?: string };

/** 線だけのアイコン。意味は、そばの文字か `aria-label` で伝える */
export function Icon({ name, size = 16, className }: Props) {
  const { box, paths } = ICONS[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${box} ${box}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
