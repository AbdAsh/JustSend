import { NextResponse } from "next/server";
import { db } from "@/db";
import { smtpConfigs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { encrypt } from "@/lib/crypto";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// PUT: Update a config
export async function PUT(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params;
        const { name, host, port, username, password, isDefault } = await request.json();

        // Check config exists
        const [existing] = await db
            .select()
            .from(smtpConfigs)
            .where(eq(smtpConfigs.id, id))
            .limit(1);

        if (!existing) {
            return NextResponse.json({ error: "Config not found." }, { status: 404 });
        }

        // If setting as default, unset all others first
        if (isDefault) {
            await db.update(smtpConfigs).set({ isDefault: false });
        }

        // Only re-encrypt password if a new one is provided
        const encryptedPassword =
            password !== undefined && password !== null && password !== ""
                ? encrypt(password)
                : existing.password;

        const [updated] = await db
            .update(smtpConfigs)
            .set({
                name: name ?? existing.name,
                host: host ?? existing.host,
                port: port ?? existing.port,
                username: username !== undefined ? username || null : existing.username,
                password: encryptedPassword,
                isDefault: isDefault ?? existing.isDefault,
            })
            .where(eq(smtpConfigs.id, id))
            .returning();

        const { password: _, ...safe } = updated;

        return NextResponse.json({ config: safe });
    } catch (err: unknown) {
        console.error("SMTP config PUT error:", err);
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Internal server error." },
            { status: 500 }
        );
    }
}

// DELETE: Remove a config
export async function DELETE(_request: Request, { params }: RouteParams) {
    try {
        const { id } = await params;

        const [deleted] = await db
            .delete(smtpConfigs)
            .where(eq(smtpConfigs.id, id))
            .returning();

        if (!deleted) {
            return NextResponse.json({ error: "Config not found." }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (err: unknown) {
        console.error("SMTP config DELETE error:", err);
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Internal server error." },
            { status: 500 }
        );
    }
}
