import { MessageCircle } from "lucide-react";
import Link from "./IntentLink";

export function ReplyLink({
  hi = false,
  plan,
  styleId,
}: {
  hi?: boolean;
  plan?: string;
  styleId?: string;
}) {
  const params = new URLSearchParams({ via: "whatsapp" });
  if (hi) params.set("lang", "hi");
  if (plan) params.set("plan", plan);
  if (styleId) params.set("style", styleId);
  return (
    <Link
      className="reply-link no-print"
      href={"/request/?" + params.toString()}
    >
      <MessageCircle aria-hidden="true" size={18} strokeWidth={2.1} />
      {hi ? "WhatsApp पर जवाब माँगें" : "Request a WhatsApp reply"}
    </Link>
  );
}
