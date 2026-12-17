import type { ReactNode } from "react";
import type { ToastType } from "../core/types";

// Paths from the FMUI "7000 UI Icons" set (linear style), by Cristian Muñoz. See NOTICE.md.

const Svg = ({ children }: { children: ReactNode }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const CIRCLE = "M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z";

export const SuccessIcon = () => (
  <Svg>
    <path d={CIRCLE} />
    <path d="M7.75 12L10.58 14.83L16.25 9.17" />
  </Svg>
);

export const ErrorIcon = () => (
  <Svg>
    <path d={CIRCLE} />
    <path d="M9.17 14.83L14.83 9.17" />
    <path d="M14.83 14.83L9.17 9.17" />
  </Svg>
);

export const WarningIcon = () => (
  <Svg>
    <path d="M12 7.75V13" />
    <path d="M21.08 8.58V15.42C21.08 16.54 20.48 17.58 19.51 18.15L13.57 21.58C12.6 22.14 11.4 22.14 10.42 21.58L4.48 18.15C3.51 17.59 2.91 16.55 2.91 15.42V8.58C2.91 7.46 3.51 6.42 4.48 5.85L10.42 2.42C11.39 1.86 12.59 1.86 13.57 2.42L19.51 5.85C20.48 6.42 21.08 7.45 21.08 8.58Z" />
    <path d="M12 16.2V16.3" />
  </Svg>
);

export const InfoIcon = () => (
  <Svg>
    <path d={CIRCLE} />
    <path d="M12 8V13" />
    <path d="M11.99 16H12" />
  </Svg>
);

/** The set's "add" glyph turned 45°. */
export const CloseIcon = () => (
  <Svg>
    <path d="M7.76 16.24L16.24 7.76" />
    <path d="M16.24 16.24L7.76 7.76" />
  </Svg>
);

export const Spinner = () => <span className="tl-spinner" aria-hidden="true" />;

export type ToastIcons = Partial<Record<ToastType | "close", ReactNode>>;

export const defaultIcons: Required<ToastIcons> = {
  default: null,
  success: <SuccessIcon />,
  error: <ErrorIcon />,
  warning: <WarningIcon />,
  info: <InfoIcon />,
  loading: <Spinner />,
  close: <CloseIcon />,
};
