export type IconName =
  | "arrow" | "back" | "building" | "clock" | "close" | "leaf" | "locate" | "menu"
  | "navigation" | "overview" | "pin" | "search" | "bolt" | "chevron";

const paths: Record<IconName, React.ReactNode> = {
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  back: <path d="m15 18-6-6 6-6" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  building: (<><path d="M5 21V5l7-3 7 3v16M9 21v-4h6v4" /><path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01" /></>),
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  leaf: (<><path d="M20 4c-8 0-14 4-14 10 0 3 2 5 5 5 6 0 9-7 9-15Z" /><path d="M4 21c3-7 8-10 13-13" /></>),
  locate: (<><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="7" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></>),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  navigation: <path d="m4 11 16-7-7 16-2.5-6.5L4 11Z" />,
  overview: (<><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /><circle cx="12" cy="12" r="2" /></>),
  pin: (<><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>),
  search: (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  bolt: <path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z" />,
};

export default function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" fill="none" height={size} width={size} viewBox="0 0 24 24"
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">
      {paths[name]}
    </svg>
  );
}
