import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261119170502 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "user_role" drop constraint if exists "user_role_user_id_unique";`);
    this.addSql(`create table if not exists "user_role" ("id" text not null, "user_id" text not null, "role" text check ("role" in ('super_admin', 'admin', 'staff')) not null default 'staff', "is_active" boolean not null default true, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "user_role_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_user_role_user_id_unique" ON "user_role" ("user_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_user_role_deleted_at" ON "user_role" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "user_role" cascade;`);
  }

}
