"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { cn } from "@/lib/utils";

const navigationItems = [
  {
    label: "Главная",
    href: "/",
  },
  {
    label: "Автомобили",
    href: "/cars",
  },
  {
    label: "Бронирование",
    href: "/booking",
  },
] as const;

export function PublicNavigation() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navigationId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  function handleEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && isOpen) {
      setIsOpen(false);
      menuButtonRef.current?.focus();
    }
  }

  return (
    <>
      <button
        ref={menuButtonRef}
        type="button"
        aria-label={isOpen ? "Закрыть меню" : "Открыть меню"}
        aria-expanded={isOpen}
        aria-controls={navigationId}
        onClick={() => setIsOpen((current) => !current)}
        onKeyDown={handleEscape}
        className="inline-flex size-11 items-center justify-center rounded-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring md:hidden"
      >
        {isOpen ? (
          <X className="size-6" aria-hidden="true" />
        ) : (
          <Menu className="size-6" aria-hidden="true" />
        )}
      </button>

      <nav
        id={navigationId}
        aria-label="Основная навигация"
        onKeyDown={handleEscape}
        className={cn(
          "col-span-2 flex-col gap-1 pt-3",
          "md:col-span-1 md:flex md:flex-row md:items-center md:gap-2 md:pt-0",
          isOpen ? "flex" : "hidden",
        )}
      >
        {navigationItems.map(({ label, href }) => {
          const isActive =
            pathname === href ||
            (href !== "/" && pathname.startsWith(`${href}/`));

          return (
            <Link
              key={href}
              href={href}
              aria-current={
                pathname === href ? "page" : isActive ? "location" : undefined
              }
              onClick={() => setIsOpen(false)}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                "hover:bg-muted hover:text-foreground",
                "focus-visible:ring-2 focus-visible:ring-ring",
                isActive ? "bg-muted text-primary" : "text-muted-foreground",
              )}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
