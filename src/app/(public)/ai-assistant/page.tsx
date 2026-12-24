import type { Metadata } from "next";
import { AiAssistantChat } from "@/components/ai/ai-assistant-chat";

export const metadata: Metadata = {
  title: "AI Harvest Assistant | KrishiHaat",
  description:
    "Ask the KrishiHaat Harvest Assistant for live open harvest batch recommendations, pre-order guidance, storage tips, and seasonal buying advice.",
};

export default function AiAssistantPage() {
  return <AiAssistantChat />;
}
