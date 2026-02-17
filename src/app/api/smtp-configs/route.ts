import { NextResponse } from "next/server";
import { db } from "@/db";
import { smtpConfigs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { encrypt } from "@/lib/crypto";

// GET: List all configs (password omitted)
export async function GET() {
    try {
        const configs = await db.select().from(smtpConfigs).orderBy(smtpConfigs.createdAt);

        // Strip passwords from response
        const safe = configs.map(({ password: _, ...rest }) => rest);

        return NextResponse.json({ configs: safe });
    } catch (err: unknown) {
        console.error("SMTP configs GET error:", err);
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Internal server error." },
            { status: 500 }
        );
    }
}

// POST: Create a new config
export async function POST(request: Request) {
    try {
        const { name, host, port, username, password, isDefault } = await request.json();

        if (!name || !host) {
            return NextResponse.json(
                { error: "Name and host are required." },
                { status: 400 }
            );
        }

        // If setting as default, unset all others first
        if (isDefault) {
            await db.update(smtpConfigs).set({ isDefault: false });
        }

        const encryptedPassword = password ? encrypt(password) : null;

        const [config] = await db
            .insert(smtpConfigs)
            .values({
                name,
                host,
                port: port ?? 587,
                username: username || null,
                password: encryptedPassword,
                isDefault: isDefault ?? false,
            })
            .returning();

        // Strip password from response
        const { password: _, ...safe } = config;

        return NextResponse.json({ config: safe }, { status: 201 });
    } catch (err: unknown) {
        console.error("SMTP configs POST error:", err);
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Internal server error." },
            { status: 500 }
        );
    }
}
