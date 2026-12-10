import { createFileRoute } from "@tanstack/react-router";
import { BitChat } from "@/components/bitchat/BitChat";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BitChat PQC — Post-Quantum Mesh Messenger" },
      { name: "description", content: "Server-free, post-quantum encrypted mesh messenger with blinded contacts and PQC-TDM calls." },
      { property: "og:title", content: "BitChat PQC — Post-Quantum Mesh Messenger" },
      { property: "og:description", content: "Server-free, post-quantum encrypted mesh messenger with blinded contacts and PQC-TDM calls." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BitChat,
});
