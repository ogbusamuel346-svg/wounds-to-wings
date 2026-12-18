CREATE TABLE "app_settings" (
    "id" TEXT NOT NULL DEFAULT 'global',
    "annual_pass_price" INTEGER NOT NULL DEFAULT 700,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "app_settings_pkey" PRIMARY KEY ("id")
);

INSERT INTO "app_settings" ("id", "annual_pass_price", "updated_at")
VALUES ('global', 700, CURRENT_TIMESTAMP);
