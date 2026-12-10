type IconProps = { className?: string };

function Svg({
    children,
    className = "size-5",
}: IconProps & { children: React.ReactNode }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}

export const HomeIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M3 11 12 3l9 8" />
        <path d="M5 10v10h14V10" />
    </Svg>
);
export const GridIcon = (p: IconProps) => (
    <Svg {...p}>
        <rect x="4" y="4" width="6" height="6" rx="1.5" />
        <rect x="14" y="4" width="6" height="6" rx="1.5" />
        <rect x="4" y="14" width="6" height="6" rx="1.5" />
        <rect x="14" y="14" width="6" height="6" rx="1.5" />
    </Svg>
);
export const ClockIcon = (p: IconProps) => (
    <Svg {...p}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
    </Svg>
);
export const PhoneIcon = (p: IconProps) => (
    <Svg {...p}>
        <rect x="7" y="2" width="10" height="20" rx="2" />
        <path d="M11 18h2" />
    </Svg>
);
export const DataIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M4 20v-4M10 20v-8M16 20V8M22 20V4" />
    </Svg>
);
export const BoltIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
    </Svg>
);
export const TvIcon = (p: IconProps) => (
    <Svg {...p}>
        <rect x="3" y="5" width="18" height="12" rx="2" />
        <path d="M8 21h8" />
    </Svg>
);
export const PlusIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M12 5v14M5 12h14" />
    </Svg>
);
export const EyeIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
    </Svg>
);
export const EyeOffIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M3 3l18 18" />
        <path d="M10.6 6.1A10.9 10.9 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.7A17 17 0 0 0 2 12s4 7 10 7a9.7 9.7 0 0 0 4.2-1" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </Svg>
);
export const LogoutIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="m16 17 5-5-5-5M21 12H9" />
    </Svg>
);

export const CheckIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M5 12.5 10 17.5 19 7" />
    </Svg>
);
export const CrossIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
);
export const UndoIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="M9 14 4 9l5-5" />
        <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
    </Svg>
);
export const ChevronIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="m9 6 6 6-6 6" />
    </Svg>
);
export const ChevronLeftIcon = (p: IconProps) => (
    <Svg {...p}>
        <path d="m15 6-6 6 6 6" />
    </Svg>
);