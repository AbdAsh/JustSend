"use client";

import { useState } from "react";
import { Header } from "@/components/header";
import { ComposeForm } from "@/components/compose-form";
import { SentMailTable } from "@/components/sent-mail-table";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  function handleSendSuccess() {
    setRefreshKey((prev) => prev + 1);
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Subtle gradient overlay */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl" />
      </div>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6">
          {/* Left: Compose Form */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ComposeForm onSuccess={handleSendSuccess} />
          </div>

          {/* Right: Sent Mail Table */}
          <div className="min-h-0">
            <SentMailTable refreshKey={refreshKey} />
          </div>
        </div>
      </main>
    </div>
  );
}
