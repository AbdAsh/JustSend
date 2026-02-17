"use client";

import { useState } from "react";
import { Settings } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { SmtpConfigManager } from "@/components/smtp-config-manager";

export function Header() {
    const [settingsOpen, setSettingsOpen] = useState(false);

    return (
        <>
            <header className="w-full border-b border-border/40 bg-background/60 backdrop-blur-xl sticky top-0 z-50">
                <div className="mx-auto max-w-7xl flex items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-3">
                        <Image
                            src="/logo.png"
                            alt="JustSend"
                            width={40}
                            height={40}
                            className="rounded-xl shadow-lg shadow-violet-500/20"
                        />
                        <div>
                            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                                JustSend
                            </h1>
                            <p className="text-xs text-muted-foreground -mt-0.5">
                                Lightweight email sender
                            </p>
                        </div>
                    </div>

                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:text-foreground cursor-pointer"
                                    onClick={() => setSettingsOpen(true)}
                                >
                                    <Settings className="w-5 h-5" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>SMTP Settings</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            </header>

            <SmtpConfigManager
                open={settingsOpen}
                onOpenChange={setSettingsOpen}
            />
        </>
    );
}
