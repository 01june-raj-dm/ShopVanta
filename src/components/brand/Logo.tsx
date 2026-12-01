import Link from "next/link";

interface LogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  href?: string;
}

export function Logo({
  variant = "dark",
  size = "md",
  href = "/",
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
          <img
            src="/images/shopvanta-logo.jpg"
            alt="ShopVanta — Elevate Your Every Purchase"
            className={`${heightClass} w-auto object-contain`}
          />
        </span>
      ) : (
        <img
          src="/images/shopvanta-logo.png"
          alt="ShopVanta — Elevate Your Every Purchase"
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
