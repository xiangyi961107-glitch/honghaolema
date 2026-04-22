import { pgTable, serial, text, timestamp, index } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    content: text("content").notNull(),
    tags: text("tags").array().default([]),
    read_time: text("read_time").default("5分钟"),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("blog_posts_created_at_idx").on(table.created_at),
  ]
);
