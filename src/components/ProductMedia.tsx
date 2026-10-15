"use client";

import Image from "next/image";
import { useState } from "react";
import type { Kind } from "@/lib/products";
import { ProductArt } from "./ProductArt";

/** Product photo, falling back to the drawn illustration when there's no photo or it fails to load. */
export function ProductMedia({ kind, image, alt, sizes }: { kind: Kind; image?: string; alt: string; sizes: string }) {
  const [failed, setFailed] = useState(false);

  if (!image || failed) return <ProductArt kind={kind} />;
  return (
    <Image
      src={image}
      alt={alt}
      fill
      sizes={sizes}
      style={{ objectFit: "contain", padding: "8%" }}
      onError={() => setFailed(true)}
    />
  );
}
