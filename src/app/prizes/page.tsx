import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/layout/PagePlaceholder";

export const metadata: Metadata = {
  title: "Prize Pool — TECHNOVATE 8.0 · IIIT Naya Raipur",
};

/** Placeholder — creative direction and content for this page are coming separately. */
export default function Page() {
  return <PagePlaceholder href="/prizes" title="Prize pool" />;
}
