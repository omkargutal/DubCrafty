import { redirect } from "next/navigation";

/** The Dashboard arrives in a later milestone; until then the app opens on My projects. */
export default function HomePage() {
  redirect("/projects");
}
