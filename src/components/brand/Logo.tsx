import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  href?: string;
  priority?: boolean;
}

export function Logo({
  variant = "dark",
  size = "md",
  href = "/",
  priority = false,
}: LogoProps) {
  const heightClass =
    size === "sm"
      ? "h-10"
      : size === "lg"
        ? "h-16"
        : "h-13";

  const content = (
    <span className="inline-flex items-center group select-none">
      {variant === "light" ? (
        <span className="inline-flex items-center rounded-xl bg-[#F4F5EF] px-2.5 py-1 shadow-xs transition-transform duration-300 group-hover:scale-105">
          <Image
            src="/images/shopvanta-logo.jpg"
            alt="ShopVanta — Elevate Your Every Purchase"
            width={232}
            height={200}
            sizes="80px"
            loading={priority ? undefined : "eager"}
            priority={priority}
            className={`${heightClass} w-auto object-contain`}
          />
        </span>
      ) : (
        <Image
          src="/images/shopvanta-logo.png"
          alt="ShopVanta — Elevate Your Every Purchase"
          width={232}
          height={200}
          sizes="80px"
          loading={priority ? undefined : "eager"}
          priority={priority}
          className={`${heightClass} w-auto object-contain transition-transform duration-300 group-hover:scale-105`}
        />
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="ShopVanta Home">
      {content}
    </Link>
  );
}
