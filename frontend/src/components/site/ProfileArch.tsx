import { Img } from "@/components/site/Img";
import { NoPhoto } from "@/components/site/NoPhoto";
import type { TeamMember } from "@/lib/types";

/**
 * Team member picture on their own page: a blue arch with the person in front of it, head
 * rising above the arch (as on ALU's programme page). A PNG with the background removed stands
 * in front of the arch; any other photo fills the arch. With no photo yet, a plain circle with
 * their initials stands in until one is added in the dashboard.
 */
export function ProfileArch({ member }: { member: TeamMember }) {
  const photo = member.photo;

  if (!photo) {
    return (
      <div className="relative mx-auto flex w-[240px] flex-none justify-center sm:w-[300px] lg:mx-0">
        <NoPhoto name={member.name} className="w-full border-white/30 text-[4.5rem] sm:text-[5.5rem]" />
      </div>
    );
  }

  const cutout = /\.png($|\?)/i.test(photo);
  return (
    <div className="profile-arch relative mx-auto w-[280px] flex-none sm:w-[340px] lg:mx-0">
      {/* The arch. When a photo fills it, it starts lower so the photo's top edge is the arch. */}
      <span aria-hidden="true" className={`profile-arch-shape absolute inset-x-0 bottom-0 rounded-t-[999px] bg-band ${cutout ? "top-[17%]" : "top-0"}`} />
      {cutout ? (
        <Img src={photo} alt={`Photo of ${member.name}`} className="relative mx-auto block w-[86%]" />
      ) : (
        <Img src={photo} alt={`Photo of ${member.name}`} className="relative block aspect-[4/5] w-full rounded-t-[999px] border-[10px] border-b-0 border-band object-cover" />
      )}
    </div>
  );
}
