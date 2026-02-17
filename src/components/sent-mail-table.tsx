"use client";

import { useEffect, useState, useCallback } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmailDetailDialog } from "@/components/email-detail-dialog";
import { Inbox, Mail } from "lucide-react";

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

interface SentMailTableProps {
    refreshKey: number;
}

function timeAgo(dateStr: string) {
    const now = Date.now();
    const date = new Date(dateStr).getTime();
    const diff = now - date;

    const seconds = Math.floor(diff / 1000);
    if (seconds < 60) return "just now";

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;

    return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
    });
}

export function SentMailTable({ refreshKey }: SentMailTableProps) {
    const [emails, setEmails] = useState<Email[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    const fetchEmails = useCallback(async () => {
        try {
            const res = await fetch("/api/emails");
            const data = await res.json();
            setEmails(data.emails || []);
        } catch (err) {
            console.error("Failed to fetch emails:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEmails();
    }, [fetchEmails, refreshKey]);

    function handleRowClick(email: Email) {
        setSelectedEmail(email);
        setDialogOpen(true);
    }

    return (
        <>
            <Card className="border-border/40 bg-card/50 backdrop-blur-sm shadow-xl shadow-black/10 flex flex-col h-full">
                <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                        <Inbox className="w-4 h-4 text-violet-400" />
                        Sent Mail
                    </CardTitle>
                    <CardDescription>
                        {loading
                            ? "Loading..."
                            : `${emails.length} email${emails.length !== 1 ? "s" : ""} sent`}
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 min-h-0 pb-4">
                    {loading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-4">
                                    <Skeleton className="h-4 w-[140px]" />
                                    <Skeleton className="h-4 w-[180px]" />
                                    <Skeleton className="h-5 w-[70px] rounded-full" />
                                    <Skeleton className="h-4 w-[60px]" />
                                </div>
                            ))}
                        </div>
                    ) : emails.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                                <Mail className="w-8 h-8 text-muted-foreground/50" />
                            </div>
                            <p className="text-sm font-medium text-muted-foreground">
                                No emails sent yet
                            </p>
                            <p className="text-xs text-muted-foreground/60 mt-1">
                                Compose your first email to get started
                            </p>
                        </div>
                    ) : (
                        <ScrollArea className="h-[calc(100vh-340px)] min-h-[300px]">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-border/30 hover:bg-transparent">
                                        <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                            From
                                        </TableHead>
                                        <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                            To
                                        </TableHead>
                                        <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                            Subject
                                        </TableHead>
                                        <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                            Status
                                        </TableHead>
                                        <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground text-right">
                                            Date
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {emails.map((email, index) => (
                                        <TableRow
                                            key={email.id}
                                            onClick={() => handleRowClick(email)}
                                            className="cursor-pointer border-border/20 hover:bg-white/[0.02] transition-colors animate-in fade-in slide-in-from-bottom-1"
                                            style={{
                                                animationDelay: `${index * 30}ms`,
                                                animationFillMode: "both",
                                            }}
                                        >
                                            <TableCell className="text-sm font-mono text-muted-foreground max-w-[140px] truncate">
                                                {email.from}
                                            </TableCell>
                                            <TableCell className="text-sm font-mono max-w-[140px] truncate">
                                                {email.to}
                                            </TableCell>
                                            <TableCell className="text-sm max-w-[200px] truncate">
                                                {email.subject}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        email.status === "DELIVERED"
                                                            ? "default"
                                                            : "destructive"
                                                    }
                                                    className={
                                                        email.status === "DELIVERED"
                                                            ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20 text-xs"
                                                            : "bg-rose-500/15 text-rose-400 border-rose-500/20 text-xs"
                                                    }
                                                >
                                                    {email.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground text-right whitespace-nowrap">
                                                {timeAgo(email.createdAt)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    )}
                </CardContent>
            </Card>

            <EmailDetailDialog
                email={selectedEmail}
                open={dialogOpen}
                onOpenChange={setDialogOpen}
            />
        </>
    );
}
