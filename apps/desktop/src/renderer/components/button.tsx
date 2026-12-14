import { cn } from "cn";
import type { ComponentProps } from "react";

import { Button as ShadcnButton } from "@/components/ui/button.tsx";

import { Icon, type IconSvgElement } from "./icon.tsx";

/**
 * The design system's buttons (ferro.pen, Button component): shadcn's button in the design's
 * three sizes and four looks.
 */
const SIZES = {
  sm: "h-6 gap-1.5 rounded-[6px] px-2 text-xs [&_svg]:size-3",
  md: "h-7 gap-1.5 rounded-[7px] px-3 text-sm [&_svg]:size-3.5",
  lg: "h-8 gap-1.5 rounded-lg px-3.5 text-sm [&_svg]:size-4",
} as const;

const VARIANTS = {
  primary: { shadcn: "default", className: "hover:bg-primary/90" },
  secondary: {
    shadcn: "secondary",
    className: "bg-secondary text-foreground hover:bg-secondary-hover",
  },
  ghost: {
    shadcn: "ghost",
    className: "text-muted-foreground hover:bg-hover hover:text-foreground dark:hover:bg-hover",
  },
  destructive: {
    shadcn: "destructive",
    className: "bg-destructive-soft hover:bg-destructive-line dark:bg-destructive-soft",
  },
} as const;

type ButtonProps = Omit<ComponentProps<typeof ShadcnButton>, "variant" | "size"> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  leadIcon?: IconSvgElement;
  trailIcon?: IconSvgElement;
};

export function Button({
  variant = "secondary",
  size = "md",
  leadIcon,
  trailIcon,
  className,
  children,
  ...props
}: ButtonProps) {
  const look = VARIANTS[variant];
  return (
    <ShadcnButton
      variant={look.shadcn}
      className={cn(
        "border-0 font-medium active:not-aria-[haspopup]:translate-y-0",
        SIZES[size],
        look.className,
        className,
      )}
      {...props}
    >
      {leadIcon && <Icon icon={leadIcon} />}
      {children}
      {trailIcon && <Icon icon={trailIcon} />}
    </ShadcnButton>
  );
}

const ICON_SIZES = {
  sm: "size-6 rounded-[6px] [&_svg]:size-3.5",
  md: "size-7 rounded-[7px]",
  lg: "size-8 rounded-lg",
} as const;

/** A square button that is only an icon; the label is for screen readers and the tooltip. */
export function IconButton({
  icon,
  label,
  size = "md",
  className,
  ...props
}: Omit<ComponentProps<typeof ShadcnButton>, "variant" | "size" | "children"> & {
  icon: IconSvgElement;
  label: string;
  size?: keyof typeof ICON_SIZES;
}) {
  return (
    <ShadcnButton
      variant="ghost"
      aria-label={label}
      className={cn(
        "border-0 p-0 text-muted-foreground hover:bg-hover hover:text-foreground dark:hover:bg-hover",
        ICON_SIZES[size],
        className,
      )}
      {...props}
    >
      <Icon icon={icon} />
    </ShadcnButton>
  );
}
