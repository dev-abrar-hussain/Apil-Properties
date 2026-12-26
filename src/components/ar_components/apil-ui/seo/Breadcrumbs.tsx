import Link from "next/link";
import type { ReactNode } from "react";
import { BreadcrumbListSchema } from "../structured-data";
import { toAbsoluteUrl } from "@/utils/structured-data";

export interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  baseUrl?: string;
  schemaId?: string;
  schemaUrl?: string;
  children?: ReactNode;
}

function absoluteUrl(href: string, baseUrl?: string) {
  if (href.startsWith("http")) return toAbsoluteUrl(href);
  if (baseUrl) {
    const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");
    const normalizedHref = href.startsWith("/") ? href : `/${href}`;
    const hrefWithoutDuplicateLocale =
      normalizedBaseUrl.endsWith("/ar") &&
      (normalizedHref === "/ar" || normalizedHref.startsWith("/ar/"))
        ? normalizedHref.replace(/^\/ar(?=\/|$)/, "")
        : normalizedHref;

    return toAbsoluteUrl(`${normalizedBaseUrl}${hrefWithoutDuplicateLocale}`);
  }
  return toAbsoluteUrl(href);
}

export default function Breadcrumbs({
  items,
  baseUrl,
  schemaId = "breadcrumb-schema",
  schemaUrl,
  children,
}: BreadcrumbsProps) {
  const schemaItems = items.map((item) => ({
    name: item.label,
    url: absoluteUrl(item.href, baseUrl),
  }));
  const resolvedSchemaUrl =
    schemaUrl || schemaItems[schemaItems.length - 1]?.url || "";

  return (
    <>
      <BreadcrumbListSchema
        id={schemaId}
        schemaId={
          resolvedSchemaUrl ? `${resolvedSchemaUrl}#breadcrumb` : undefined
        }
        items={schemaItems}
      />
      {children ?? (
        <nav
          className="custom-container px-4 py-4"
          aria-label="مسار التنقل"
          dir="rtl"
        >
          <ol className="flex flex-wrap items-center gap-2 text-sm text-text/70">
            {items.map((item, index) => {
              const isLast = index === items.length - 1;

              return (
                <li key={item.href} className="flex items-center gap-2">
                  {isLast ? (
                    <span className="font-semibold text-secondary">
                      {item.label}
                    </span>
                  ) : (
                    <Link href={item.href} className="hover:text-primary">
                      {item.label}
                    </Link>
                  )}
                  {!isLast ? <span aria-hidden="true">/</span> : null}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
    </>
  );
}
