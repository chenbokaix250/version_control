"use client";

import { useState } from "react";
import { ChatInterface } from "@/components/ChatInterface";

export default function Home() {
  const [directory, setDirectory] = useState("");

  return (
    <main style={{ height: "100vh", background: "#f5f5f5" }}>
      <ChatInterface directory={directory} onDirectoryChange={setDirectory} />
    </main>
  );
}
