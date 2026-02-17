import { NextResponse } from "next/server";
import { db } from "@/db";
import { sentEmails } from "@/db/schema";
import { createTransporter } from "@/lib/smtp";

export async function POST(request: Request) {
    try {
        const { from, to, subject, body, smtpConfigId } = await request.json();

        // Validate required fields
        if (!from || !to || !subject || !body || !smtpConfigId) {
            return NextResponse.json(
                { success: false, error: "All fields (from, to, subject, body, smtpConfigId) are required." },
                { status: 400 }
            );
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(from)) {
            return NextResponse.json(
                { success: false, error: "Invalid 'from' email address." },
                { status: 400 }
            );
        }
        if (!emailRegex.test(to)) {
            return NextResponse.json(
                { success: false, error: "Invalid 'to' email address." },
                { status: 400 }
            );
        }

        let status: "DELIVERED" | "FAILED" = "DELIVERED";
        let errorMessage: string | undefined;

        try {
            const transporter = await createTransporter(smtpConfigId);
            await transporter.sendMail({
                from,
                to,
                subject,
                text: body,
            });
        } catch (err: unknown) {
            status = "FAILED";
            errorMessage =
                err instanceof Error ? err.message : "Failed to send email via SMTP.";
        }

        // Log to database
        const [email] = await db
            .insert(sentEmails)
            .values({ from, to, subject, body, status, smtpConfigId, error: errorMessage ?? null })
            .returning();

        return NextResponse.json({
            success: status === "DELIVERED",
            email,
            error: errorMessage,
        });
    } catch (err: unknown) {
        console.error("Send API error:", err);
        return NextResponse.json(
            {
                success: false,
                error: err instanceof Error ? err.message : "Internal server error.",
            },
            { status: 500 }
        );
    }
}
