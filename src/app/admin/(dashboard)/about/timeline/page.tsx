import { redirect } from "next/navigation";

// The timeline is now edited on the About page.
export default function TimelinePage() {
  redirect("/admin/about");
}
