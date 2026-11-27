import { notFound } from "next/navigation";
import { Lab } from "./Lab";

/** Dev-only art lab for iterating on the illustrated cast. 404s in production. */
export default function LabPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Lab />;
}
