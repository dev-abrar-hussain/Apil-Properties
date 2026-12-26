"use client";

import { usePathname } from "next/navigation";
import type { IContactUs } from "@/types/contactUs";
import type { ContactUsMap } from "@/utils/contactUsFetch";
import type {
  DynamicNavigationMenuItem,
  NavigationMenuMap,
} from "@/utils/navigationMenuFetch";
import { resolveActiveMenuSlug } from "@/utils/navigationMenuFetch";
import ImageComponent from "./ui/ImageComponent";
import Link from "next/link";
import ImagePopup from "@/ar_components/inquiry/popups/ImagePopup";
import ConditionalPopup from "@/ar_components/inquiry/popups/ConditionalPopup";
import FloatingSupportButtons from "./FloatingSupportButtons";
import { formatArabicPhone, toArabicDigits } from "@/utils/arabicFormat";

type FooterLink = {
  label: string;
  href: string;
};

const companyLinks: FooterLink[] = [
  { label: "من نحن", href: "/ar/about" },
  { label: "تواصل معنا", href: "/ar/uae/contact" },
  { label: "المدونة", href: "/ar/uae/blog" },
  { label: "أضف عقارك", href: "/ar/list-your-property" },
  {
    label: "أفضل وكيل عقاري في دبي",
    href: "/ar/best-real-estate-agent-dubai",
  },
];

const helpLinks: FooterLink[] = [
  { label: "الأسئلة الشائعة", href: "/ar/uae/questions" },
  { label: "الشروط والأحكام", href: "/ar/terms-and-conditions" },
  { label: "سياسة الخصوصية", href: "/ar/privacy-policy" },
  { label: "خريطة الموقع", href: "/sitemap.html" },
];

function prefixArabicHref(href: string) {
  if (
    !href ||
    href === "#" ||
    href.startsWith("/ar") ||
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  ) {
    return href;
  }

  return href.startsWith("/") ? `/ar${href}` : href;
}

function prefixArabicNavigationMenus(
  navigationMenus: NavigationMenuMap,
): NavigationMenuMap {
  return Object.fromEntries(
    Object.entries(navigationMenus || {}).map(([slug, items]) => [
      slug,
      (items as DynamicNavigationMenuItem[]).map((item) => ({
        ...item,
        href: item.href ? prefixArabicHref(item.href) : item.href,
        children: item.children?.map((child) => ({
          ...child,
          href: prefixArabicHref(child.href),
        })),
        groups: item.groups?.map((group) => ({
          ...group,
          title: group.title,
          items: group.items.map((child) => ({
            ...child,
            href: prefixArabicHref(child.href),
          })),
        })),
      })),
    ]),
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: FooterLink[];
}) {
  if (!links.length) return null;

  return (
    <div className="min-w-0">
      <h2 className="text-[17px] font-extrabold leading-6 text-white md:text-[18px]">
        {title}
      </h2>
      <ul className="mt-4 space-y-3 text-[14px] font-semibold leading-[22px] text-white/72 md:text-[15px] md:leading-[23px]">
        {links.map((item) => (
          <li key={`${title}-${item.href}-${item.label}`}>
            <Link
              href={item.href}
              prefetch={false}
              className="transition hover:text-[#D99A28]"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface FooterProps {
  contactUs: IContactUs;
  contactUsMap?: ContactUsMap;
  footerMenus?: NavigationMenuMap;
}

export default function Footer({
  contactUs,
  contactUsMap,
  footerMenus,
}: FooterProps) {
  const pathname = usePathname() || "";
  const activeCountrySlug = resolveActiveMenuSlug(pathname, footerMenus, "ar");

  const activeContactUs =
    (contactUsMap && contactUsMap[activeCountrySlug]) ||
    (contactUsMap && contactUsMap.uae) ||
    (contactUsMap && contactUsMap.default) ||
    contactUs;

  const prefixedMenus = footerMenus
    ? prefixArabicNavigationMenus(footerMenus)
    : {};

  const activeMenuColumns: DynamicNavigationMenuItem[] =
    (prefixedMenus && prefixedMenus[activeCountrySlug]) ||
    (prefixedMenus && prefixedMenus.uae) ||
    (prefixedMenus && prefixedMenus.default) ||
    [];

  const phoneNumber = activeContactUs?.phone_number;
  const whatsappNumber = activeContactUs?.whatsapp_number;
  const email = activeContactUs?.email;
  const footerDescription =
    activeContactUs?.footer_description || activeContactUs?.description;

  return (
    <footer className="bg-[#06182B] text-white dir-rtl text-right">
      <ConditionalPopup>
        <ImagePopup />
      </ConditionalPopup>
      <FloatingSupportButtons
        phoneNumber={phoneNumber || ""}
        whatsappNumber={whatsappNumber || ""}
      />

      <div className="custom-container px-4 py-8 md:py-9">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[minmax(250px,1.3fr)_repeat(4,minmax(0,1fr))] lg:gap-8">
          <div className="max-w-[270px]">
            <Link href="/ar" prefetch={false} className="inline-flex">
              <ImageComponent
                src="asset/image/APIL-White_1764920740.webp"
                alt="APIL Properties"
                width={128}
                height={44}
                className="h-auto w-[128px] object-contain"
              />
            </Link>

            <div
              className="mt-4 text-[14px] font-medium leading-[23px] text-white/72 md:text-[15px] md:leading-[24px] [&_p]:m-0"
              dangerouslySetInnerHTML={{
                __html:
                  footerDescription ||
                  "أبيل بروبرتيز هي وكالة عقارية موثوقة تقدم حلولاً عقارية متكاملة.",
              }}
            />

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {activeContactUs?.social_media?.map((media, index) => (
                <a
                  key={`${media?.url || "social"}-${index}`}
                  href={media?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                      aria-label={media?.img_alt_text || "رابط APIL الاجتماعي"}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/18 bg-white/[0.04] transition hover:border-[#D99A28] hover:bg-[#D99A28]/15"
                >
                  <ImageComponent
                    src={media?.image}
                    alt={media?.img_alt_text || "وسائل التواصل الاجتماعي"}
                    width={18}
                    height={18}
                    className="h-[18px] w-[18px] object-contain"
                  />
                </a>
              ))}
            </div>
          </div>

          {activeMenuColumns.length > 0 ? (
            activeMenuColumns.map((column, colIdx) => {
              const childrenLinks = (column.children || []).map((c) => ({
                label: c.label,
                href: c.href || "#",
              }));
              const groupLinks = (column.groups || []).flatMap((g) =>
                g.items.map((c) => ({
                  label: c.label,
                  href: c.href || "#",
                })),
              );
              const allLinks = [...childrenLinks, ...groupLinks];

              return (
                <FooterColumn
                  key={`api-col-${colIdx}-${column.label}`}
                  title={column.label}
                  links={allLinks}
                />
              );
            })
          ) : (
            <>
              <FooterColumn title="الشركة" links={companyLinks} />
              <FooterColumn title="المساعدة" links={helpLinks} />
            </>
          )}
        </div>

        <div className="mt-8 border-t border-white/12 pt-5">
          <div className="flex flex-col gap-4 text-[14px] font-semibold leading-[21px] text-white/68 md:text-[15px] lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2">
              {phoneNumber ? (
                <a
                  href={`tel:${phoneNumber}`}
                  className="transition hover:text-[#D99A28]"
                >
                  <span dir="ltr">{formatArabicPhone(phoneNumber)}</span>
                </a>
              ) : null}
              {whatsappNumber ? (
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-[#D99A28]"
                >
                  واتساب: <span dir="ltr">{formatArabicPhone(whatsappNumber)}</span>
                </a>
              ) : null}
              {email ? (
                <a
                  href={`mailto:${email}`}
                  className="transition hover:text-[#D99A28]"
                >
                  {email}
                </a>
              ) : null}
            </div>

            <p>
              &copy; {toArabicDigits(new Date().getFullYear())} APIL Properties. جميع الحقوق
              محفوظة.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
