import nodemailer from "nodemailer";
import { db } from "@/db";
import { smtpConfigs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { decrypt } from "@/lib/crypto";

/**
 * Create a nodemailer transporter from a stored SMTP config.
 * Decrypts the password at send-time — no caching, supports hot-swapping.
 */
export async function createTransporter(configId: string) {
    const [config] = await db
        .select()
        .from(smtpConfigs)
        .where(eq(smtpConfigs.id, configId))
        .limit(1);

    if (!config) {
        throw new Error(`SMTP config "${configId}" not found.`);
    }

    const decryptedPassword = config.password ? decrypt(config.password) : undefined;

    return nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.port === 465,
        ...(config.username && decryptedPassword
            ? { auth: { user: config.username, pass: decryptedPassword } }
            : {}),
    });
}
