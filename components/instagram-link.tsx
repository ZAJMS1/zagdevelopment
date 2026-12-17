import { ButtonLink } from "@/components/ui/button";

const handle = "zag.development";
const profile = `https://www.instagram.com/${handle}/`;

function InstagramIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 fill-none stroke-current stroke-2">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.5" className="origin-center motion-safe:transition-transform motion-safe:group-hover/btn:scale-75 motion-safe:group-focus-visible/btn:scale-75" />
      <circle cx="17.7" cy="6.3" r="1.25" className="fill-current stroke-none" />
    </svg>
  );
}

export function InstagramLink({ variant = "handle" }: { variant?: "icon" | "handle" | "follow" }) {
  if (variant === "icon") {
    return (
      <a
        href={profile}
        target="_blank"
        rel="noreferrer noopener"
        title={`Instagram · @${handle}`}
        aria-label={`Instagram @${handle} (opens in a new tab)`}
        className="group/btn hidden size-11 items-center justify-center rounded-full text-fog transition-colors hover:bg-white/5 hover:text-ice focus-visible:text-ice lg:flex"
      >
        <InstagramIcon />
      </a>
    );
  }

  const follow = variant === "follow";
  return (
    <ButtonLink
      href={profile}
      external
      size="sm"
      variant={follow ? "secondary" : "ghost"}
      className={follow
        ? "gap-2.5 border-navy/20 bg-transparent text-navy hover:border-navy hover:bg-white"
        : "gap-2 px-0 text-[15px] font-medium text-ice no-underline hover:text-snow"}
    >
      <InstagramIcon />
      {follow ? "Follow us on Instagram" : <span><span className="sr-only">Instagram </span>@{handle}</span>}
    </ButtonLink>
  );
}
