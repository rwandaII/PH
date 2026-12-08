import Link from "next/link";
import { Img } from "@/components/site/Img";
import type { TeamMember } from "@/lib/types";
import { NoPhoto } from "./NoPhoto";
import { Chevron } from "./icons";

interface CardData {
  name: string;
  role?: string;
  expertise: string;
  competence: string;
  photo?: string | null;
}

/**
 * A member of the key technical team: their photo (or a plain initials circle until one is added),
 * name, role, expertise and competence.
 */
export function KeyTeamCard({ member, href, index = 0 }: { member: CardData; href?: string; index?: number }) {
  const body = (
    <>
      <span className="relative block h-[112px] w-[112px] flex-none overflow-hidden rounded-full border-[3px] border-white bg-mist shadow-[0_0_0_1px_#cfe3ee,0_18px_36px_-20px_rgba(0,46,109,.7)]">
        {member.photo ? (
          <Img src={member.photo} alt={`Photo of ${member.name}`} sizes="112px" className="absolute inset-0 h-full w-full object-cover object-top" />
        ) : (
          <NoPhoto name={member.name} className="absolute inset-0 border-0 text-[2.125rem]" />
        )}
      </span>

      <span className="mt-5 block text-[1.0625rem] font-bold leading-[1.25] text-navy transition-colors group-hover:text-accent">{member.name}</span>
      {member.role && member.role !== member.expertise && <span className="mt-1 block text-[0.8125rem] font-semibold text-accent">{member.role}</span>}

      <span className="mt-4 grid gap-2.5 border-t border-[#dcebf3] pt-4 text-[0.8125rem] leading-[1.4]">
        {member.expertise && (
          <span className="flex gap-2.5">
            <span className="w-[96px] flex-none text-[0.75rem] font-bold uppercase tracking-[.08em] text-grey">Expertise</span>
            <span className="text-ink">{member.expertise}</span>
          </span>
        )}
        {member.competence && (
          <span className="flex gap-2.5">
            <span className="w-[96px] flex-none text-[0.75rem] font-bold uppercase tracking-[.08em] text-grey">Competence</span>
            <span className="text-ink">{member.competence}</span>
          </span>
        )}
      </span>

      {href && (
        <span className="mt-auto flex justify-end pt-5">
          <span className="inline-flex items-center gap-2 text-[0.78125rem] font-semibold text-accent opacity-70 transition-opacity group-hover:opacity-100">
            Profile <Chevron size={9} />
          </span>
        </span>
      )}
    </>
  );

  const cls =
    "key-card group relative flex h-full flex-col overflow-hidden border border-[#dcebf3] bg-white p-5 shadow-[0_22px_44px_-34px_rgba(0,30,70,.6)] outline-none transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-1.5 hover:border-accent/60 hover:shadow-[0_30px_60px_-30px_rgba(0,46,109,.55)] focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:p-6";
  return href ? (
    <Link href={href} className={cls} style={{ "--i": index } as React.CSSProperties}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export const keyCardData = (m: TeamMember): CardData => ({
  name: m.name,
  role: m.role,
  expertise: m.expertise,
  competence: m.competence,
  photo: m.photo,
});
