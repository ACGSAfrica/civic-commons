import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  ArrowUp01Icon,
  ArrowUpRight01Icon,
  Cancel01Icon,
  CircleIcon,
  Link02Icon,
  MinusSignIcon,
  PlusSignIcon,
  RotateLeft01Icon,
  Search01Icon,
  SidebarLeftIcon,
  Tick02Icon,
  ViewIcon,
  MoreHorizontalIcon,
  NewTwitterIcon,
  Linkedin01Icon,
  YoutubeIcon,
  ViewOffIcon,
} from "@hugeicons/core-free-icons";

const icon = (svg) => {
  const Icon = (props) => <HugeiconsIcon icon={svg} strokeWidth={1.5} {...props} />;
  return Icon;
};

export const ArrowLeft = icon(ArrowLeft02Icon);
export const ArrowRight = icon(ArrowRight02Icon);
export const Check = icon(Tick02Icon);
export const ChevronDown = icon(ArrowDown01Icon);
export const ChevronLeft = icon(ArrowLeft01Icon);
export const ChevronRight = icon(ArrowRight01Icon);
export const ChevronUp = icon(ArrowUp01Icon);
export const ArrowUpRight = icon(ArrowUpRight01Icon);
export const Circle = icon(CircleIcon);
export const Eye = icon(ViewIcon);
export const EyeOff = icon(ViewOffIcon);
export const Link2 = icon(Link02Icon);
// Hand-drawn 24px line icons. Hugeicons only covers the basic controls and brand logos.
const custom = (paths) => {
  const Icon = ({ size = 24, strokeWidth = 1.5, ...props }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {paths}
    </svg>
  );
  return Icon;
};
// Plain circular arc; spin it with `animate-spin`.
export const Loader2 = custom(<path d="M21 12a9 9 0 1 1-6.219-8.56" />);
// Plain house outline: one closed shape, no door.
export const HomeNav = custom(
  <path d="M4 10.2a2 2 0 0 1 .76-1.57l6-4.72a2 2 0 0 1 2.48 0l6 4.72A2 2 0 0 1 20 10.2V18.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />,
);
// Books on a shelf, the last one leaning.
export const CoursesNav = custom(
  <>
    <rect x="3.5" y="5" width="4" height="14" rx="1" />
    <rect x="8.5" y="3.5" width="4" height="15.5" rx="1" />
    <path d="M8.5 7.5h4" />
    <rect x="14.6" y="5.4" width="4" height="14" rx="1" transform="rotate(-14 16.6 12.4)" />
    <path d="M2.5 20.5h19" />
  </>,
);
export const Award = custom(
  <>
    <circle cx="12" cy="9" r="5.5" />
    <circle cx="12" cy="9" r="2.2" />
    <path d="M8.6 13.4 7 21l5-2.5 5 2.5-1.6-7.6" />
  </>,
);
export const Download = custom(<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M4.5 19.5h15" />);
export const Upload = custom(<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4.5 19.5h15" />);
export const Earth = custom(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 3.5c-2.2 2.3-3.4 5.2-3.4 8.5s1.2 6.2 3.4 8.5c2.2-2.3 3.4-5.2 3.4-8.5S14.2 5.8 12 3.5zM3.5 12h17" />
  </>,
);
export const Flag = custom(
  <>
    <path d="M5 21V4" />
    <path d="M5 4.5h11.5l-2.5 4 2.5 4H5z" />
  </>,
);
export const Headphones = custom(
  <>
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <rect x="3.5" y="14" width="4" height="6.5" rx="1.5" />
    <rect x="16.5" y="14" width="4" height="6.5" rx="1.5" />
  </>,
);
export const MessageCircle = custom(
  <path d="M12 4c4.7 0 8.5 3.2 8.5 7.2s-3.8 7.2-8.5 7.2c-1 0-2-.1-2.9-.4L5 20l.9-3.6c-1.5-1.3-2.4-3.2-2.4-5.2C3.5 7.2 7.3 4 12 4z" />,
);
export const Users = custom(
  <>
    <circle cx="9" cy="8.5" r="3" />
    <path d="M3.5 20a5.5 5.5 0 0 1 11 0z" />
    <circle cx="16.5" cy="9.5" r="2.3" />
    <path d="M16 14.5a4.5 4.5 0 0 1 4.5 4.5" />
  </>,
);
export const KeyRound = custom(
  <>
    <circle cx="8.5" cy="15.5" r="4.5" />
    <path d="M11.7 12.3 19.5 4.5m-3 3 2.5 2.5M14 10l2 2" />
  </>,
);
export const Landmark = custom(
  <>
    <path d="M3.5 9 12 4l8.5 5z" />
    <path d="M5.5 9v8m4.3-8v8m4.4-8v8m4.3-8v8M3.5 20h17m-16-3h15" />
  </>,
);
export const Lock = custom(
  <>
    <rect x="4.5" y="10" width="15" height="10.5" rx="2" />
    <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
    <circle cx="12" cy="14.5" r="1.5" />
    <path d="M12 16v2" />
  </>,
);
export const LogOut = custom(
  <path d="M14.5 4.5H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h7.5M10.5 12h10M17 8.5l3.5 3.5-3.5 3.5" />,
);
export const PenSquare = custom(
  <path d="M11.5 4.5H6a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h11.5a2 2 0 0 0 2-2v-5.5M17.5 3.8a1.8 1.8 0 0 1 2.6 2.6L12.5 14l-3.3.8.8-3.3z" />,
);
export const Play = custom(
  <path d="M7 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 7 5.2z" />,
);
export const Printer = custom(
  <>
    <path d="M7 8.5V4h10v4.5" />
    <rect x="3.5" y="8.5" width="17" height="8" rx="2" />
    <rect x="7" y="14" width="10" height="6.5" rx=".5" />
    <path d="M16.5 11.5h.01" />
  </>,
);
export const ShieldX = custom(
  <path d="M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zm-2.5 6 5 5m0-5-5 5" />,
);
export const Trash2 = custom(
  <path d="M4 6.5h16M9 6.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v1.5m-9 0 .9 12.1a2 2 0 0 0 2 1.9h6.2a2 2 0 0 0 2-1.9L18 6.5m-8 4v6m4-6v6" />,
);
export const Video = custom(
  <>
    <rect x="3" y="6" width="13" height="12" rx="2" />
    <path d="m16 10.5 5-3v9l-5-3" />
  </>,
);
export const User = custom(
  <>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 20a7 7 0 0 1 14 0" />
  </>,
);
export const Verified = custom(
  <path d="m12 3 2.2 1.6 2.7-.1.8 2.6 2.2 1.6-.9 2.6.9 2.6-2.2 1.6-.8 2.6-2.7-.1L12 21l-2.2-1.6-2.7.1-.8-2.6-2.2-1.6.9-2.6-.9-2.6 2.2-1.6.8-2.6 2.7.1zM9 12l2 2 4-4" />,
);
export const Clock = custom(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </>,
);
export const ImageIcon = custom(
  <>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
    <circle cx="9" cy="9.5" r="1.5" />
    <path d="m20.5 15-4.5-4.5-9 9" />
  </>,
); // Curved arrow back, for replying.
export const Reply = custom(<path d="M9.5 6.5 4.5 11.5l5 5M4.5 11.5H14a5.5 5.5 0 0 1 5.5 5.5v1" />);
// Page with a plus, for creating something new.
export const FilePlus = custom(
  <path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5zm0 0v5h5M12 11.5v6m-3-3h6" />,
);
// Person with a minus, for removing someone.
export const UserMinus = custom(
  <>
    <circle cx="10" cy="8" r="3.5" />
    <path d="M3.5 20a6.5 6.5 0 0 1 11.5-4.2M16 18h5" />
  </>,
);
// Rubber stamp, for review and approval.
export const Stamp = custom(
  <>
    <circle cx="12" cy="6" r="2.5" />
    <path d="M10.5 8.5h3l.8 4h-4.6zM6.5 19.5h11" />
    <rect x="4.5" y="12.5" width="15" height="3.5" rx="1" />
  </>,
);
export const Minus = icon(MinusSignIcon);
export const PanelLeft = icon(SidebarLeftIcon);
export const Plus = icon(PlusSignIcon);
export const RotateCcw = icon(RotateLeft01Icon);
export const Search = icon(Search01Icon);
export const X = icon(Cancel01Icon);
export const MoreHorizontal = icon(MoreHorizontalIcon);
export const XTwitter = icon(NewTwitterIcon);
export const LinkedIn = icon(Linkedin01Icon);
export const YouTube = icon(YoutubeIcon);
