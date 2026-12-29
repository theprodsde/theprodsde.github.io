import Link from "next/link";

const socials = [
  { label: "Twitter", href: "https://twitter.com/theprodsde" },
  { label: "Medium", href: "https://medium.com/@theprodsde" },
  { label: "Dev.to", href: "https://dev.to/theprodsde" },
];

export default function SocialLinks() {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      {socials.map(({ label, href }) => (
        <Link
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="py-2 text-sm text-text-muted hover:text-lime underline underline-offset-4
                     decoration-border hover:decoration-lime transition-colors duration-150"
        >
          {label}
        </Link>
      ))}
    </div>
  );
}
