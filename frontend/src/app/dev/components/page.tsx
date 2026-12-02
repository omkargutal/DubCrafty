import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gallery } from "./Gallery";

export const metadata: Metadata = { title: "Components" };

/** Development-only review page for the component library (hidden in production). */
export default function ComponentsPage() {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_SHOW_DEV_PAGES !== "1") {
    notFound();
  }
  return (
    <>
      <h1>Components</h1>
      <p className="muted">
        Every component in every state. Use the theme control in the top bar and resize to check phone and
        tablet.
      </p>
      <Gallery />
    </>
  );
}
