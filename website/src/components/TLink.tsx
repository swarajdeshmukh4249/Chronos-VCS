"use client";
import { useShell } from "./Shell";
import { BASE } from "@/lib/site";

/* A link that plays the page curtain before changing route. External links behave normally. */
export default function TLink({ href, children, className, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { navigate } = useShell();
  const external = /^https?:/.test(href);
  return (
    <a
      href={external ? href : BASE + href}
      className={className}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      onClick={(e) => {
        if (external || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        navigate(href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
