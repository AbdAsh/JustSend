"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface SmtpConfig {
    id: string;
    name: string;
    host: string;
    port: number;
    username: string | null;
    isDefault: boolean;
}

interface SmtpConfigDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editConfig?: SmtpConfig | null;
    onSaved: () => void;
}

export function SmtpConfigDialog({
    open,
    onOpenChange,
    editConfig,
    onSaved,
}: SmtpConfigDialogProps) {
    const [name, setName] = useState("");
    const [host, setHost] = useState("");
    const [port, setPort] = useState("587");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [isDefault, setIsDefault] = useState(false);
    const [saving, setSaving] = useState(false);

    const isEdit = !!editConfig;

    useEffect(() => {
        if (editConfig) {
            setName(editConfig.name);
            setHost(editConfig.host);
            setPort(String(editConfig.port));
            setUsername(editConfig.username ?? "");
            setPassword("");
            setIsDefault(editConfig.isDefault);
        } else {
            setName("");
            setHost("");
            setPort("587");
            setUsername("");
            setPassword("");
            setIsDefault(false);
        }
    }, [editConfig, open]);

    const canSubmit = name.trim() && host.trim() && !saving;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!canSubmit) return;

        setSaving(true);
        try {
            const payload = {
                name,
                host,
                port: parseInt(port, 10),
                username: username || null,
                password: password || undefined,
                isDefault,
            };

            const url = isEdit
                ? `/api/smtp-configs/${editConfig.id}`
                : "/api/smtp-configs";

            const res = await fetch(url, {
                method: isEdit ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success(
                    isEdit ? "Config updated" : "Config created",
                    { description: `${name} (${host})` }
                );
                onSaved();
                onOpenChange(false);
            } else {
                toast.error("Error", { description: data.error });
            }
        } catch {
            toast.error("Network error", {
                description: "Could not reach the server.",
            });
        } finally {
            setSaving(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md border-border/40 bg-card/95 backdrop-blur-xl">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? "Edit SMTP Config" : "Add SMTP Config"}
                    </DialogTitle>
                    <DialogDescription>
                        {isEdit
                            ? "Update the SMTP server configuration."
                            : "Add a new SMTP server to send emails through."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                    <div className="space-y-2">
                        <Label htmlFor="smtp-name">Name</Label>
                        <Input
                            id="smtp-name"
                            placeholder='e.g. "Work Gmail" or "Marketing SES"'
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="bg-background/50 border-border/50"
                        />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-2 space-y-2">
                            <Label htmlFor="smtp-host">Host</Label>
                            <Input
                                id="smtp-host"
                                placeholder="smtp.gmail.com"
                                value={host}
                                onChange={(e) => setHost(e.target.value)}
                                className="bg-background/50 border-border/50"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="smtp-port">Port</Label>
                            <Input
                                id="smtp-port"
                                type="number"
                                placeholder="587"
                                value={port}
                                onChange={(e) => setPort(e.target.value)}
                                className="bg-background/50 border-border/50"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="smtp-username">Username</Label>
                        <Input
                            id="smtp-username"
                            placeholder="user@example.com (optional)"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="bg-background/50 border-border/50"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="smtp-password">Password</Label>
                        <Input
                            id="smtp-password"
                            type="password"
                            placeholder={isEdit ? "Leave empty to keep current" : "SMTP password (optional)"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="bg-background/50 border-border/50"
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-border/40 p-3">
                        <Label htmlFor="smtp-default" className="text-sm cursor-pointer">
                            Set as default
                        </Label>
                        <Switch
                            id="smtp-default"
                            checked={isDefault}
                            onCheckedChange={setIsDefault}
                        />
                    </div>

                    <Button
                        type="submit"
                        disabled={!canSubmit}
                        className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-500/20 cursor-pointer"
                    >
                        {saving ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Saving...
                            </>
                        ) : isEdit ? (
                            "Update Config"
                        ) : (
                            "Add Config"
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
