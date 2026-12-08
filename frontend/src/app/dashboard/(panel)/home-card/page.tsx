import { redirect } from "next/navigation";

/** The Home page card is now part 2 of Dashboard → Pages → Home. */
export default function HomeCardMoved() {
  redirect("/dashboard/pages/home/intro");
}
