import { WebsiteBrief } from "./WebsiteBrief";
export const metadata = {
  title: "Request a website",
  description:
    "Share your website requirements, timeline and budget with Pritam Chaurasiya.",
  alternates: { canonical: "/request/" },
};
export default function RequestPage() {
  return <WebsiteBrief />;
}
