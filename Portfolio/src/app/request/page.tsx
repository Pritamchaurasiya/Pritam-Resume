import { pageMetadata } from "@/lib/pageMetadata";
import { WebsiteBrief } from "./WebsiteBrief";
export const metadata = pageMetadata("/request/", "Request a Website Quote", "Describe your business, pages, budget and launch date. Send Pritam Chaurasiya a website project brief in English or Hindi.");
export default function RequestPage() {
  return <WebsiteBrief />;
}
