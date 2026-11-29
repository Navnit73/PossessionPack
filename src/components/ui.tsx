import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { IconChevronDown } from "@/components/icons";
import { cn } from "@/lib/utils";

export function buttonClass(variant: "primary" | "accent" | "outline" | "ghost" = "primary", size: "md" | "sm" = "md") {
  return cn("btn", `btn-${variant}`, size === "sm" && "btn-sm");
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "accent" | "outline" | "ghost";
  size?: "md" | "sm";
};

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return <button className={cn(buttonClass(variant, size), className)} {...props} />;
}

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: "primary" | "accent" | "outline" | "ghost";
  size?: "md" | "sm";
};

export function ButtonLink({ href, variant = "primary", size = "md", className, children, ...props }: ButtonLinkProps) {
  return (
    <Link href={href} className={cn(buttonClass(variant, size), className)} {...props}>
      {children}
    </Link>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("card", className)}>{children}</div>;
}

export function Pill({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "green" | "amber" | "red" | "dark" | "lime";
  className?: string;
}) {
  return <span className={cn("pill", tone !== "neutral" && `pill-${tone}`, className)}>{children}</span>;
}

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: "info" | "warn" | "danger" | "success";
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  const styles = {
    info: "bg-paper-deep text-ink",
    warn: "bg-[#fbecc9] text-[#5c4300]",
    danger: "bg-[#f6dfda] text-[#7a1c13]",
    success: "bg-[#e4f0df] text-[#1c5537]",
  } as const;
  return (
    <div className={cn("rounded-2xl p-4 sm:p-5", styles[tone], className)} role={tone === "danger" ? "alert" : undefined}>
      <p className="text-sm font-extrabold">{title}</p>
      {children ? <div className="mt-1.5 text-sm leading-relaxed opacity-90">{children}</div> : null}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}>
      {eyebrow ? <p className={cn("eyebrow", align === "center" && "justify-center")}>{eyebrow}</p> : null}
      <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">{title}</h2>
      {intro ? <p className="mt-4 text-[16px] leading-relaxed text-muted">{intro}</p> : null}
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  htmlFor,
  className,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label className="label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && !error ? <p className="hint">{hint}</p> : null}
      {error ? (
        <p className="mt-1.5 text-xs font-semibold text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("input", className)} {...props} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="select-wrap">
      <select className={cn("select", className)} {...props} />
      <IconChevronDown className="select-chevron" />
    </div>
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn("textarea", className)} {...props} />;
}

export function CheckboxRow({
  label,
  hint,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className={cn("checkbox-row cursor-pointer", className)}>
      <input type="checkbox" {...props} />
      <span className="min-w-0">
        <span className="block text-sm font-bold text-ink">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs leading-relaxed text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

export function Stat({ value, label, hint }: { value: string; label: string; hint?: string }) {
  return (
    <div>
      <p className="display text-3xl text-forest">{value}</p>
      <p className="mt-1 text-xs font-extrabold uppercase tracking-wide text-muted">{label}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function Divider({ className }: { className?: string }) {
  return <hr className={cn("rule", className)} />;
}
