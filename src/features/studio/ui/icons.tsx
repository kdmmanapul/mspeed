import type { ReactNode, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 16, children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const ResetIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M4 5v5h5" />
    <path d="M4.6 10A8 8 0 1 1 4 13" strokeLinecap="butt" />
  </Svg>
);

export const ShareIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 15V3M7 8l5-5 5 5M5 13v8h14v-8" />
  </Svg>
);

export const DownloadIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
  </Svg>
);

export const BookmarkIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M6 3h12v18l-6-4.5L6 21V3Z" strokeLinejoin="round" />
  </Svg>
);

export const RotateLeftIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M9 6 4 11l5 5" />
    <path d="M4 11h10a6 6 0 0 1 6 6v1" />
  </Svg>
);

export const RotateRightIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="m15 6 5 5-5 5" />
    <path d="M20 11H10a6 6 0 0 0-6 6v1" />
  </Svg>
);

export const MinusIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M4 12h16" />
  </Svg>
);

export const UploadIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
  </Svg>
);

export const TrashIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14" />
  </Svg>
);

export const CopyIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M9 9h11v12H9zM5 15H4V3h11v1" />
  </Svg>
);

export const LayersIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="m12 3 9 5-9 5-9-5 9-5ZM3 13l9 5 9-5" strokeLinejoin="round" />
  </Svg>
);
