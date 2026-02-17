"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Mail, User, Clock, FileText, AlertTriangle } from "lucide-react";

interface Email {
    id: string;
    from: string;
    to: string;
    subject: string;
    body: string;
    status: "DELIVERED" | "FAILED";
    error?: string | null;
    createdAt: string;
}

interface EmailDetailDialogProps {
    email: Email | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

function formatDate(dateStr: string) {
    const date = new Date(dateStr);
    return date.toLocaleString("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function EmailDetailDialog({
    email,
    open,
    onOpenChange,
}: EmailDetailDialogProps) {
    if (!email) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg border-border/40 bg-card/95 backdrop-blur-xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-lg">
                        <Mail className="w-5 h-5 text-violet-400" />
                        Email Details
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 mt-2">
                    {/* Status */}
                    <div className="flex items-center justify-between">
                        <Badge
                            variant={email.status === "DELIVERED" ? "default" : "destructive"}
                            className={
                                email.status === "DELIVERED"
                                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/25"
                                    : "bg-rose-500/15 text-rose-400 border-rose-500/20 hover:bg-rose-500/25"
                            }
                        >
                            {email.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(email.createdAt)}
                        </span>
                    </div>

                    {email.status === "FAILED" && email.error && (
                        <div className="flex items-start gap-2 p-3 rounded-md bg-rose-500/10 border border-rose-500/20 text-sm">
                            <AlertTriangle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                            <p className="text-rose-300 text-xs leading-relaxed">
                                {email.error}
                            </p>
                        </div>
                    )}

                    <Separator className="bg-border/40" />

                    {/* From */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                            <User className="w-3 h-3" />
                            From
                        </label>
                        <p className="text-sm font-mono bg-background/50 px-3 py-2 rounded-md border border-border/30">
                            {email.from}
                        </p>
                    </div>

                    {/* To */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                            <User className="w-3 h-3" />
                            To
                        </label>
                        <p className="text-sm font-mono bg-background/50 px-3 py-2 rounded-md border border-border/30">
                            {email.to}
                        </p>
                    </div>

                    {/* Subject */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                            <FileText className="w-3 h-3" />
                            Subject
                        </label>
                        <p className="text-sm font-medium bg-background/50 px-3 py-2 rounded-md border border-border/30">
                            {email.subject}
                        </p>
                    </div>

                    {/* Body */}
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Message
                        </label>
                        <ScrollArea className="h-[200px] rounded-md border border-border/30 bg-background/50">
                            <pre className="text-sm p-4 whitespace-pre-wrap font-sans leading-relaxed">
                                {email.body}
                            </pre>
                        </ScrollArea>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
