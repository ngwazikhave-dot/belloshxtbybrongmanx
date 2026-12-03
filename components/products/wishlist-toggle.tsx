"use client";

import { Heart } from "lucide-react";
import { useLocalLists } from "@/components/store/local-lists";

export function WishlistToggle({ id, name, className }: { id: string; name: string; className?: string }) {
  const { isWishlisted, toggleWishlist, ready } = useLocalLists();
  const saved = isWishlisted(id);
  return (
    <button
      type="button"
      onClick={() => toggleWishlist(id)}
      disabled={!ready}
      aria-label={`${saved ? "Remove" : "Save"} ${name} ${saved ? "from" : "to"} wishlist`}
      aria-pressed={saved}
      className={className ?? "absolute right-3 top-3 grid h-10 w-10 place-items-center border border-paper/60 bg-black/65 text-paper transition-colors hover:border-brass hover:text-brass disabled:opacity-60"}
    >
      <Heart size={17} fill={saved ? "currentColor" : "none"} strokeWidth={1.5} />
    </button>
  );
}
