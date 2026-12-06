import React from 'react';

const icons = {
  expand: <path d="M8 5 1 12l7 7M1 12h22M16 5l7 7-7 7" />,
  collapse: <path d="M1 12h8M5 8l4 4-4 4M23 12h-8M19 8l-4 4 4 4" />,
  'expand-diagonal': <path d="M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7" />,
  'collapse-diagonal': <path d="M4 20l6-6M14 10l6-6M4 14h6v6M20 10h-6V4" />,
  reset: <path d="M3 10a9 9 0 1 1 2.64 8.36M3 4v6h6" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M11 17h2" /><circle cx="12" cy="7.5" r="0.75" fill="currentColor" stroke="none" /></>,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  external: <path d="M15 3h6v6M21 3 10 14M11 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />,
  board: <><rect x="2" y="3" width="20" height="18" rx="3" /><path d="M9 3v18M16 3v18M5 7h1M12 7h1M19 7h1M5 11h1M12 11h1" /></>,
  table: <><rect x="2" y="3" width="20" height="18" rx="3" /><path d="M2 9h20M2 15h20M9 3v18" /></>,
};

export default function FigureIcon({name, size = 20}) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {icons[name]}
    </svg>
  );
}
