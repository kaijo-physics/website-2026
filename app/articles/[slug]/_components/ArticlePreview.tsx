"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ArticlePreview({
  slug,
  version,
}: {
  slug: string;
  version: string;
}) {
  const router = useRouter();
  useEffect(() => {
    const changes = new EventSource(
      `/articles/${encodeURIComponent(slug)}/changes`,
    );
    changes.onmessage = (event) => {
      if (event.data !== version) router.refresh();
    };
    return () => changes.close();
  }, [router, slug, version]);
  return null;
}
