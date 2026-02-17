import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const smtpConfigs = sqliteTable("smtp_configs", {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    host: text("host").notNull(),
    port: integer("port").notNull().default(587),
    username: text("username"),
    password: text("password"),
    isDefault: integer("is_default", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "timestamp" })
        .default(sql`(strftime('%s', 'now'))`)
        .notNull(),
});

export const sentEmails = sqliteTable("sent_emails", {
    id: text("id")
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    from: text("from").notNull(),
    to: text("to").notNull(),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    status: text("status", { enum: ["DELIVERED", "FAILED"] })
        .default("DELIVERED")
        .notNull(),
    smtpConfigId: text("smtp_config_id"),
    error: text("error"),
    createdAt: integer("created_at", { mode: "timestamp" })
        .default(sql`(strftime('%s', 'now'))`)
        .notNull(),
});
