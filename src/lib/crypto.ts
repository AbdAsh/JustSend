import { randomBytes, createCipheriv, createDecipheriv } from "crypto";
import path from "path";
import fs from "fs";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
const KEY_LENGTH = 32;

function getKeyFilePath(): string {
    const dbPath = process.env.DB_FILE_PATH ?? "./data/justsend.db";
    return path.join(path.dirname(dbPath), ".encryption_key");
}

function resolveKey(): Buffer {
    // 1. Try env var first
    const envKey = process.env.ENCRYPTION_KEY;
    if (envKey && envKey.trim().length > 0) {
        const buf = Buffer.from(envKey.trim(), "hex");
        if (buf.length !== KEY_LENGTH) {
            throw new Error(
                `ENCRYPTION_KEY must be a ${KEY_LENGTH * 2}-character hex string (${KEY_LENGTH} bytes). Got ${buf.length} bytes.`
            );
        }
        return buf;
    }

    // 2. Try reading from persisted key file
    const keyFilePath = getKeyFilePath();
    if (fs.existsSync(keyFilePath)) {
        const hex = fs.readFileSync(keyFilePath, "utf-8").trim();
        const buf = Buffer.from(hex, "hex");
        if (buf.length === KEY_LENGTH) {
            return buf;
        }
    }

    // 3. Auto-generate and persist a new key
    const newKey = randomBytes(KEY_LENGTH);
    const keyDir = path.dirname(keyFilePath);
    if (!fs.existsSync(keyDir)) {
        fs.mkdirSync(keyDir, { recursive: true });
    }
    fs.writeFileSync(keyFilePath, newKey.toString("hex"), { mode: 0o600 });
    return newKey;
}

// Module-level singleton (survives hot reloads)
const globalForCrypto = globalThis as unknown as { _encKey?: Buffer };
if (!globalForCrypto._encKey) {
    globalForCrypto._encKey = resolveKey();
}
const KEY = globalForCrypto._encKey;

/**
 * Encrypt a plaintext string.
 * Returns format: `base64(iv):base64(authTag):base64(ciphertext)`
 */
export function encrypt(plaintext: string): string {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, KEY, iv);

    const encrypted = Buffer.concat([
        cipher.update(plaintext, "utf8"),
        cipher.final(),
    ]);

    const authTag = cipher.getAuthTag();

    return [
        iv.toString("base64"),
        authTag.toString("base64"),
        encrypted.toString("base64"),
    ].join(":");
}

/**
 * Decrypt a string produced by `encrypt()`.
 */
export function decrypt(encrypted: string): string {
    const parts = encrypted.split(":");
    if (parts.length !== 3) {
        throw new Error("Invalid encrypted format. Expected iv:authTag:ciphertext");
    }

    const iv = Buffer.from(parts[0], "base64");
    const authTag = Buffer.from(parts[1], "base64");
    const ciphertext = Buffer.from(parts[2], "base64");

    const decipher = createDecipheriv(ALGORITHM, KEY, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
        decipher.update(ciphertext),
        decipher.final(),
    ]);

    return decrypted.toString("utf8");
}
