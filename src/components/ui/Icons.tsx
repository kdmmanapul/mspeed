import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 16, children, ...props }: IconProps) {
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

export const ArrowUpRight = (props: IconProps) => (
  <Svg {...props}>
    <path d="M6 18 18 6M8 6h10v10" />
  </Svg>
);

export const ArrowRight = (props: IconProps) => (
  <Svg {...props}>
    <path d="M3 12h18M14 5l7 7-7 7" />
  </Svg>
);

export const ArrowDown = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 3v18M5 14l7 7 7-7" />
  </Svg>
);

export const Plus = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 4v16M4 12h16" />
  </Svg>
);

export const Close = (props: IconProps) => (
  <Svg {...props}>
    <path d="M5 5l14 14M19 5 5 19" />
  </Svg>
);

export const Check = (props: IconProps) => (
  <Svg {...props}>
    <path d="m4 12.5 5 5L20 6.5" />
  </Svg>
);

export const Phone = (props: IconProps) => (
  <Svg {...props}>
    <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" strokeLinejoin="round" />
  </Svg>
);

export const Chat = (props: IconProps) => (
  <Svg {...props}>
    <path d="M4 5h16v11H9l-5 4V5Z" strokeLinejoin="round" />
  </Svg>
);

export const Pin = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z" strokeLinejoin="round" />
    <circle cx="12" cy="9.500" r="2.250" />
  </Svg>
);

export const Hexagon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12 2.500 20.200 7.250v9.500L12 21.500l-8.200-4.750v-9.500L12 2.500Z" strokeLinejoin="round" />
  </Svg>
);
