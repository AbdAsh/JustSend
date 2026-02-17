"use client";

import { useState, useEffect, useCallback } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SmtpConfigDialog } from "@/components/smtp-config-dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Server, Star } from "lucide-react";

interface SmtpConfig {
    id: string;
    name: string;
    host: string;
    port: number;
    username: string | null;
    isDefault: boolean;
}

interface SmtpConfigManagerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SmtpConfigManager({ open, onOpenChange }: SmtpConfigManagerProps) {
    const [configs, setConfigs] = useState<SmtpConfig[]>([]);
    const [loading, setLoading] = useState(true);
    const [editConfig, setEditConfig] = useState<SmtpConfig | null>(null);
    const [addDialogOpen, setAddDialogOpen] = useState(false);

    const fetchConfigs = useCallback(async () => {
        try {
            const res = await fetch("/api/smtp-configs");
            const data = await res.json();
            setConfigs(data.configs || []);
        } catch {
            console.error("Failed to fetch SMTP configs");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (open) {
            setLoading(true);
            fetchConfigs();
        }
    }, [open, fetchConfigs]);

    async function handleDelete(config: SmtpConfig) {
        try {
            const res = await fetch(`/api/smtp-configs/${config.id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                toast.success("Config deleted", { description: config.name });
                fetchConfigs();
            } else {
                const data = await res.json();
                toast.error("Error", { description: data.error });
            }
        } catch {
            toast.error("Network error");
        }
    }

    function handleEdit(config: SmtpConfig) {
        setEditConfig(config);
        setAddDialogOpen(true);
    }

    function handleAdd() {
        setEditConfig(null);
        setAddDialogOpen(true);
    }

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-lg border-border/40 bg-card/95 backdrop-blur-xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Server className="w-5 h-5 text-violet-400" />
                            SMTP Configurations
                        </DialogTitle>
                        <DialogDescription>
                            Manage your SMTP servers. Switch between them when composing emails.
                        </DialogDescription>
                    </DialogHeader>

                    <ScrollArea className="max-h-[400px] mt-2">
                        {loading ? (
                            <div className="py-8 text-center text-sm text-muted-foreground">
                                Loading...
                            </div>
                        ) : configs.length === 0 ? (
                            <div className="py-8 text-center">
                                <Server className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
                                <p className="text-sm text-muted-foreground">No SMTP configs yet</p>
                                <p className="text-xs text-muted-foreground/60 mt-1">
                                    Add one to start sending emails
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {configs.map((config, index) => (
                                    <div key={config.id}>
                                        {index > 0 && <Separator className="bg-border/20 my-2" />}
                                        <div className="flex items-center justify-between p-3 rounded-lg hover:bg-white/[0.02] transition-colors">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-medium truncate">
                                                        {config.name}
                                                    </span>
                                                    {config.isDefault && (
                                                        <Badge className="bg-violet-500/15 text-violet-400 border-violet-500/20 text-[10px] px-1.5">
                                                            <Star className="w-2.5 h-2.5 mr-0.5" />
                                                            Default
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground font-mono mt-0.5">
                                                    {config.host}:{config.port}
                                                    {config.username && ` • ${config.username}`}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1 ml-3">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer"
                                                    onClick={() => handleEdit(config)}
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground hover:text-rose-400 cursor-pointer"
                                                    onClick={() => handleDelete(config)}
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </ScrollArea>

                    <Button
                        onClick={handleAdd}
                        className="w-full mt-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-500/20 cursor-pointer"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add SMTP Config
                    </Button>
                </DialogContent>
            </Dialog>

            <SmtpConfigDialog
                open={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                editConfig={editConfig}
                onSaved={fetchConfigs}
            />
        </>
    );
}
