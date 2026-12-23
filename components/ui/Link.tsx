import NextLink from "next/link";
import type { ComponentProps } from "react";

import { linkTarget } from "@/lib/link-target";

type LinkProps = Omit<ComponentProps<"a">, "target" | "rel"> &
  Pick<ComponentProps<typeof NextLink>, "onNavigate">;

export default function Link({ href, onNavigate, ...props }: LinkProps) {
  const targetProps = linkTarget(href);

  // サイト内のパスは Next.js で遷移し、目次や外部URLはブラウザに任せる。
  if (href?.startsWith("/") && !href.startsWith("//") && !targetProps.target) {
    return (
      <NextLink {...props} href={href} {...targetProps} onNavigate={onNavigate} />
    );
  }

  return <a {...props} href={href} {...targetProps} />;
}
