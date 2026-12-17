import type { CSSProperties, ReactNode } from "react";
import { Toaster, type ToasterProps } from "toastloom";

interface StageProps
  extends Pick<
    ToasterProps,
    "theme" | "position" | "richColors" | "expand" | "duration" | "visibleToasts" | "closeButton" | "hotkey"
  > {
  /** The `toasterId` this preview's toasts are sent to. */
  id: string;
  label: string;
  className?: string;
  width?: string;
  children?: ReactNode;
}

/**
 * A framed preview with its own Toaster. The frame's transform makes it the
 * containing block for the toaster's `position: fixed`, so toasts stay inside.
 */
export function Stage({ id, label, className, width = "calc(100% - 32px)", children, ...props }: StageProps) {
  return (
    <div className={className ? `stage ${className}` : "stage"} data-theme={props.theme}>
      {children}
      <Toaster
        id={id}
        duration={Number.POSITIVE_INFINITY}
        position="bottom-center"
        closeButton
        hotkey={[]}
        offset={16}
        containerAriaLabel={`${label} preview`}
        style={{ "--tl-width": width, "--tl-min-width": "0px" } as CSSProperties}
        {...props}
      />
    </div>
  );
}
