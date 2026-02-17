import { NextResponse } from "next/server";
import { db } from "@/db";
import { sentEmails } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const limit = Math.min(
            parseInt(searchParams.get("limit") ?? "50", 10),
            200
        );

        const emails = await db
            .select()
            .from(sentEmails)
            .orderBy(desc(sentEmails.createdAt))
            .limit(limit);

        return NextResponse.json({ emails });
    } catch (err: unknown) {
        console.error("Emails API error:", err);
        return NextResponse.json(
            {
                success: false,
                error: err instanceof Error ? err.message : "Internal server error.",
            },
            { status: 500 }
        );
    }
}
