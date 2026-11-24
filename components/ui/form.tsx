"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, LabelHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { SoapBubbleToggle } from "@/components/soap-bubble";

const baseField =
  "mt-1.5 w-full rounded-xl border border-sand bg-paper px-3 text-sm text-ink placeholder:text-stone/70 focus:border-brass focus:outline-none";

export function Label({ className, children, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className={cn("block text-xs font-medium text-stone", className)} {...props}>
      {children}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(baseField, "min-h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(baseField, "py-2", className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(baseField, "min-h-11", className)} {...props}>
      {children}
    </select>
  );
}

export function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return <p className="mt-1 text-xs text-sale">{children}</p>;
}

export function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex min-h-11 items-center gap-3 text-sm">
      <SoapBubbleToggle checked={checked} onCheckedChange={onChange} scale={0.8} color="#1c1917" />
      <span>{label}</span>
    </div>
  );
}

export function Panel({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-[16px] border border-sand bg-card p-4 sm:p-5", className)}>
      {title ? <h2 className="font-display text-xl">{title}</h2> : null}
      {children}
    </section>
  );
}

export function Button({ variant = "primary", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "danger" | "ghost" }) {
  const styles = {
    primary: "bg-ink text-paper",
    outline: "border border-ink text-ink",
    danger: "border border-sale text-sale",
    ghost: "text-ink underline underline-offset-4",
  }[variant];
  return <button className={cn("min-h-11 rounded-xl px-4 text-sm font-medium disabled:opacity-50", styles, className)} {...props} />;
}
