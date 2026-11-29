"use client";

import { useEffect } from "react";

export function ClearDraft({ product }: { product: "section8" | "rentIncrease" }) {
  useEffect(() => {
    try {
      const key = product === "section8" ? "pp-section8-draft-v1" : "pp-rent-increase-draft-v1";
      sessionStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  }, [product]);

  return null;
}
