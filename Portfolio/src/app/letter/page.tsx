import { pageMetadata } from "@/lib/pageMetadata";
import { PersonalLetter } from "./PersonalLetter";

export const metadata = pageMetadata(
  "/letter/",
  "Letter",
  "Read or listen in English or Hindi to how Pritam Chaurasiya works with you to turn a real business problem into a working website.",
);

export default function LetterPage() {
  return <PersonalLetter />;
}
