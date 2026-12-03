import type { ReactNode } from "react";

export function Icon({ children, size = 22, className = "", sw = 2.4 }: { children: ReactNode; size?: number; className?: string; sw?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

type P = { size?: number; className?: string };

export const ShieldIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" /><path d="m9 12 2 2 4-4" /></Icon>
);
export const SpinnerIcon = ({ className }: P) => (
  <Icon size={24} className={`animate-spin ${className ?? ""}`}><path d="M21 12a9 9 0 1 1-6.2-8.55" /></Icon>
);
export const CheckCircleIcon = ({ className }: P) => (
  <Icon size={24} className={className}><circle cx="12" cy="12" r="10" /><path d="m8 12 3 3 5-6" /></Icon>
);
export const CircleIcon = ({ className }: P) => (
  <Icon size={24} className={className}><circle cx="12" cy="12" r="10" /></Icon>
);

/* Ikon baru untuk redesign */
export const SearchIcon = ({ size = 16, className }: P) => (
  <Icon size={size} className={className} sw={2}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></Icon>
);
export const SortIcon = ({ size = 16, className }: P) => (
  <Icon size={size} className={className} sw={2}><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" /></Icon>
);
export const ChevronRight = ({ size = 14, className }: P) => (
  <Icon size={size} className={className} sw={2.4}><path d="m9 6 6 6-6 6" /></Icon>
);
export const ChevronLeft = ({ size = 14, className }: P) => (
  <Icon size={size} className={className} sw={2.4}><path d="m15 6-6 6 6 6" /></Icon>
);
export const ChevronUpDown = ({ size = 12, className }: P) => (
  <Icon size={size} className={className} sw={2.4}><path d="m8 9 4-4 4 4M8 15l4 4 4-4" /></Icon>
);
export const DocCheckIcon = ({ size = 26, className }: P) => (
  <Icon size={size} className={className} sw={1.8}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h3" /></Icon>
);
export const StarIcon = ({ size = 26, className }: P) => (
  <Icon size={size} className={className} sw={1.8}><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></Icon>
);
export const WarnIcon = ({ size = 26, className }: P) => (
  <Icon size={size} className={className} sw={1.8}><path d="M12 3 2 20h20z" /><path d="M12 10v5M12 18v.01" /></Icon>
);
export const SparkleIcon = ({ size = 16, className }: P) => (
  <Icon size={size} className={className} sw={2}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2" /></Icon>
);
export const BulbIcon = ({ size = 14, className }: P) => (
  <Icon size={size} className={className} sw={2}><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16v.01" /></Icon>
);

/* Ikon ragam disabilitas */
export const WheelchairIcon = ({ size = 26, className }: P) => (
  <Icon size={size} className={className} sw={1.8}><circle cx="11" cy="4.5" r="1.6" /><path d="M11 8v6h5l2.5 5M11 11h5" /><path d="M8.5 11.5a5.5 5.5 0 1 0 7 7" /></Icon>
);
export const EarIcon = ({ size = 26, className }: P) => (
  <Icon size={size} className={className} sw={1.8}><path d="M7 9a5 5 0 0 1 10 0c0 3-3 3.5-3 6.5a3 3 0 0 1-5.4 1.8" /><path d="M10 9a2 2 0 0 1 4 0" /><path d="m4 4 16 16" /></Icon>
);
export const BrainIcon = ({ size = 26, className }: P) => (
  <Icon size={size} className={className} sw={1.8}><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V4a3 3 0 0 0-3 0Z" /><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1" /></Icon>
);
export const MindIcon = ({ size = 26, className }: P) => (
  <Icon size={size} className={className} sw={1.8}><path d="M12 3a7 7 0 0 0-7 7c0 2.3 1 4 2.5 5.2V19a1 1 0 0 0 1 1H11" /><path d="M12 3a7 7 0 0 1 7 7c0 3-2 5-4 6v4" /><path d="M10 10a2 2 0 1 1 3 1.7c-.7.4-1 .8-1 1.5" /></Icon>
);
export const HeartPulseIcon = ({ size = 26, className }: P) => (
  <Icon size={size} className={className} sw={1.8}><path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1Z" /><path d="M5 12h3l1.5-3 3 6 1.5-3H18" /></Icon>
);
export const PeopleIcon = ({ size = 26, className }: P) => (
  <Icon size={size} className={className} sw={1.8}><circle cx="9" cy="8" r="3.2" /><path d="M3 20a6 6 0 0 1 12 0" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.2A5 5 0 0 1 21 19" /></Icon>
);

export const EyeIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></Icon>
);
export const ChatIcon = ({ size, className }: P) => (
  <Icon size={size} className={className}><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z" /><path d="M9 12h.01M13 12h.01M17 12h.01" /></Icon>
);
