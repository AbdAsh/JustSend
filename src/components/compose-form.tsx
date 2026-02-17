"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Send, Loader2 } from "lucide-react";

interface SmtpConfig {
    id: string;
    name: string;
    host: string;
    port: number;
    isDefault: boolean;
}

interface ComposeFormProps {
    onSuccess: () => void;
}

export function ComposeForm({ onSuccess }: ComposeFormProps) {
    const [configs, setConfigs] = useState<SmtpConfig[]>([]);
    const [selectedConfigId, setSelectedConfigId] = useState<string>("");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [subject, setSubject] = useState("");
    const [body, setBody] = useState("");
    const [sending, setSending] = useState(false);

    const fetchConfigs = useCallback(async () => {
        try {
            const res = await fetch("/api/smtp-configs");
            const data = await res.json();
            const cfgs: SmtpConfig[] = data.configs || [];
            setConfigs(cfgs);

            // Pre-select default config
            if (!selectedConfigId) {
                const defaultCfg = cfgs.find((c) => c.isDefault) || cfgs[0];
                if (defaultCfg) setSelectedConfigId(defaultCfg.id);
            }
        } catch {
            console.error("Failed to fetch SMTP configs");
        }
    }, [selectedConfigId]);

    useEffect(() => {
        fetchConfigs();
    }, [fetchConfigs]);

    // Re-fetch configs when the window regains focus (after settings change)
    useEffect(() => {
        function handleFocus() {
            fetchConfigs();
        }
        window.addEventListener("focus", handleFocus);
        return () => window.removeEventListener("focus", handleFocus);
    }, [fetchConfigs]);

    const isValidEmail = (email: string) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const canSubmit =
        selectedConfigId &&
        from.trim() &&
        to.trim() &&
        subject.trim() &&
        body.trim() &&
        isValidEmail(from) &&
        isValidEmail(to) &&
        !sending;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!canSubmit) return;

        setSending(true);

        try {
            const res = await fetch("/api/send", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    from,
                    to,
                    subject,
                    body,
                    smtpConfigId: selectedConfigId,
                }),
            });

            const data = await res.json();

            if (data.success) {
                toast.success("Email sent successfully!", {
                    description: `To: ${to}`,
                });
                setTo("");
                setSubject("");
                setBody("");
                onSuccess();
            } else {
                toast.error("Failed to send email", {
                    description: data.error || "Unknown error occurred.",
                });
                onSuccess();
            }
        } catch {
            toast.error("Network error", {
                description: "Could not reach the server. Please try again.",
            });
        } finally {
            setSending(false);
        }
    }

    return (
        <Card className="border-border/40 bg-card/50 backdrop-blur-sm shadow-xl shadow-black/10">
            <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Send className="w-4 h-4 text-violet-400" />
                    Compose
                </CardTitle>
                <CardDescription>
                    Send an email via SMTP
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* SMTP Config Selector */}
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">
                            SMTP Server
                        </Label>
                        {configs.length === 0 ? (
                            <p className="text-xs text-muted-foreground px-3 py-2 rounded-md border border-border/30 bg-background/50">
                                No SMTP configs found. Add one in Settings.
                            </p>
                        ) : (
                            <Select
                                value={selectedConfigId}
                                onValueChange={setSelectedConfigId}
                                disabled={sending}
                            >
                                <SelectTrigger className="bg-background/50 border-border/50">
                                    <SelectValue placeholder="Select SMTP config..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {configs.map((cfg) => (
                                        <SelectItem key={cfg.id} value={cfg.id}>
                                            <span className="flex items-center gap-2">
                                                {cfg.name}
                                                <span className="text-xs text-muted-foreground">
                                                    ({cfg.host})
                                                </span>
                                            </span>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="from" className="text-sm font-medium">
                            From
                        </Label>
                        <Input
                            id="from"
                            type="email"
                            placeholder="you@yourdomain.com"
                            value={from}
                            onChange={(e) => setFrom(e.target.value)}
                            disabled={sending}
                            className="bg-background/50 border-border/50 focus:border-violet-500/50 transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="to" className="text-sm font-medium">
                            To
                        </Label>
                        <Input
                            id="to"
                            type="email"
                            placeholder="recipient@example.com"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                            disabled={sending}
                            className="bg-background/50 border-border/50 focus:border-violet-500/50 transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="subject" className="text-sm font-medium">
                            Subject
                        </Label>
                        <Input
                            id="subject"
                            type="text"
                            placeholder="Email subject..."
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            disabled={sending}
                            className="bg-background/50 border-border/50 focus:border-violet-500/50 transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="body" className="text-sm font-medium">
                            Message
                        </Label>
                        <Textarea
                            id="body"
                            placeholder="Write your message here..."
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            disabled={sending}
                            rows={6}
                            className="bg-background/50 border-border/50 focus:border-violet-500/50 transition-colors resize-y min-h-[120px]"
                        />
                    </div>

                    <Button
                        type="submit"
                        disabled={!canSubmit}
                        className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-500/20 transition-all duration-200 cursor-pointer"
                    >
                        {sending ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Sending...
                            </>
                        ) : (
                            <>
                                <Send className="w-4 h-4 mr-2" />
                                Send Email
                            </>
                        )}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
