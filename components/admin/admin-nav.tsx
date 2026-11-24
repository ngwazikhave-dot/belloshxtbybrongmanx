"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ReceiptText, Shapes, Settings, LogOut, Images } from "lucide-react";
import { signOutAction } from "@/lib/actions/admin-auth";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ReceiptText },
  { href: "/admin/homepage", label: "Homepage", icon: Images },
  { href: "/admin/categories", label: "Categories", icon: Shapes },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav({ fullName, role }: { fullName: string; role: string }) {
  const pathname = usePathname();
  return (
    <aside className="border-b border-sand bg-charcoal text-paper md:sticky md:top-0 md:flex md:h-screen md:w-60 md:flex-col md:border-b-0 md:border-r">
      <div className="flex items-center justify-between gap-3 px-4 py-3 md:block md:py-5">
        <Link href="/admin" className="block leading-none">
          <span className="font-display text-lg tracking-tight">BELLO$HXT</span>
          <span className="mt-1 block text-[9px] tracking-[.24em] text-paper/60">ADMIN</span>
        </Link>
        <div className="text-right text-xs text-paper/70 md:mt-4 md:text-left">
          <p className="text-paper">{fullName}</p>
          <p className="capitalize">{role}</p>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:mt-2 md:flex-col md:overflow-visible md:px-2" aria-label="Admin navigation">
        {links.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm",
                active ? "bg-paper text-ink" : "text-paper/80 hover:bg-paper/10",
              )}
            >
              <Icon size={16} />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-2 pb-3 md:mt-auto md:px-3 md:pb-5">
        <form action={signOutAction}>
          <button className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm text-paper/70 hover:bg-paper/10">
            <LogOut size={16} /> Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
