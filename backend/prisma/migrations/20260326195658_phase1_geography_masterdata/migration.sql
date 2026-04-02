/*
  Warnings:

  - A unique constraint covering the columns `[mobile_number]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "users" ADD COLUMN     "kebele_id" UUID,
ADD COLUMN     "mobile_number" VARCHAR(20),
ADD COLUMN     "region_id" UUID,
ADD COLUMN     "woreda_id" UUID,
ADD COLUMN     "zone_id" UUID;

-- CreateTable
CREATE TABLE "regions" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "regions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "zones" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "region_id" UUID NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "zones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "woredas" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "zone_id" UUID NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "woredas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kebeles" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "woreda_id" UUID NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "kebeles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fertilizer_types" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "description" VARCHAR(500),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "fertilizer_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crop_categories" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "description" VARCHAR(500),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "crop_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crop_types" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "category_id" UUID NOT NULL,
    "description" VARCHAR(500),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "crop_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "seasons" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "description" VARCHAR(500),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "seasons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "budget_years" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "is_current" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "budget_years_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "unions" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "woreda_id" UUID,
    "description" VARCHAR(500),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "unions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "destinations" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "woreda_id" UUID,
    "description" VARCHAR(500),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "destinations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "primary_cooperatives" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "union_id" UUID,
    "kebele_id" UUID,
    "description" VARCHAR(500),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "primary_cooperatives_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "regions_name_key" ON "regions"("name");

-- CreateIndex
CREATE UNIQUE INDEX "regions_code_key" ON "regions"("code");

-- CreateIndex
CREATE INDEX "regions_deleted_at_idx" ON "regions"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "zones_code_key" ON "zones"("code");

-- CreateIndex
CREATE INDEX "zones_region_id_idx" ON "zones"("region_id");

-- CreateIndex
CREATE INDEX "zones_deleted_at_idx" ON "zones"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "zones_name_region_id_key" ON "zones"("name", "region_id");

-- CreateIndex
CREATE UNIQUE INDEX "woredas_code_key" ON "woredas"("code");

-- CreateIndex
CREATE INDEX "woredas_zone_id_idx" ON "woredas"("zone_id");

-- CreateIndex
CREATE INDEX "woredas_deleted_at_idx" ON "woredas"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "woredas_name_zone_id_key" ON "woredas"("name", "zone_id");

-- CreateIndex
CREATE UNIQUE INDEX "kebeles_code_key" ON "kebeles"("code");

-- CreateIndex
CREATE INDEX "kebeles_woreda_id_idx" ON "kebeles"("woreda_id");

-- CreateIndex
CREATE INDEX "kebeles_deleted_at_idx" ON "kebeles"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "kebeles_name_woreda_id_key" ON "kebeles"("name", "woreda_id");

-- CreateIndex
CREATE UNIQUE INDEX "fertilizer_types_name_key" ON "fertilizer_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "fertilizer_types_code_key" ON "fertilizer_types"("code");

-- CreateIndex
CREATE INDEX "fertilizer_types_deleted_at_idx" ON "fertilizer_types"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "crop_categories_name_key" ON "crop_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "crop_categories_code_key" ON "crop_categories"("code");

-- CreateIndex
CREATE INDEX "crop_categories_deleted_at_idx" ON "crop_categories"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "crop_types_code_key" ON "crop_types"("code");

-- CreateIndex
CREATE INDEX "crop_types_category_id_idx" ON "crop_types"("category_id");

-- CreateIndex
CREATE INDEX "crop_types_deleted_at_idx" ON "crop_types"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "crop_types_name_category_id_key" ON "crop_types"("name", "category_id");

-- CreateIndex
CREATE UNIQUE INDEX "seasons_name_key" ON "seasons"("name");

-- CreateIndex
CREATE UNIQUE INDEX "seasons_code_key" ON "seasons"("code");

-- CreateIndex
CREATE INDEX "seasons_deleted_at_idx" ON "seasons"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "budget_years_name_key" ON "budget_years"("name");

-- CreateIndex
CREATE UNIQUE INDEX "budget_years_code_key" ON "budget_years"("code");

-- CreateIndex
CREATE INDEX "budget_years_deleted_at_idx" ON "budget_years"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "unions_name_key" ON "unions"("name");

-- CreateIndex
CREATE UNIQUE INDEX "unions_code_key" ON "unions"("code");

-- CreateIndex
CREATE INDEX "unions_woreda_id_idx" ON "unions"("woreda_id");

-- CreateIndex
CREATE INDEX "unions_deleted_at_idx" ON "unions"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "destinations_name_key" ON "destinations"("name");

-- CreateIndex
CREATE UNIQUE INDEX "destinations_code_key" ON "destinations"("code");

-- CreateIndex
CREATE INDEX "destinations_woreda_id_idx" ON "destinations"("woreda_id");

-- CreateIndex
CREATE INDEX "destinations_deleted_at_idx" ON "destinations"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "primary_cooperatives_code_key" ON "primary_cooperatives"("code");

-- CreateIndex
CREATE INDEX "primary_cooperatives_union_id_idx" ON "primary_cooperatives"("union_id");

-- CreateIndex
CREATE INDEX "primary_cooperatives_kebele_id_idx" ON "primary_cooperatives"("kebele_id");

-- CreateIndex
CREATE INDEX "primary_cooperatives_deleted_at_idx" ON "primary_cooperatives"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "primary_cooperatives_name_kebele_id_key" ON "primary_cooperatives"("name", "kebele_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_mobile_number_key" ON "users"("mobile_number");

-- CreateIndex
CREATE INDEX "users_mobile_number_idx" ON "users"("mobile_number");

-- CreateIndex
CREATE INDEX "users_region_id_idx" ON "users"("region_id");

-- CreateIndex
CREATE INDEX "users_zone_id_idx" ON "users"("zone_id");

-- CreateIndex
CREATE INDEX "users_woreda_id_idx" ON "users"("woreda_id");

-- CreateIndex
CREATE INDEX "users_kebele_id_idx" ON "users"("kebele_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_region_id_fkey" FOREIGN KEY ("region_id") REFERENCES "regions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "zones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_woreda_id_fkey" FOREIGN KEY ("woreda_id") REFERENCES "woredas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_kebele_id_fkey" FOREIGN KEY ("kebele_id") REFERENCES "kebeles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "zones" ADD CONSTRAINT "zones_region_id_fkey" FOREIGN KEY ("region_id") REFERENCES "regions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "woredas" ADD CONSTRAINT "woredas_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "zones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kebeles" ADD CONSTRAINT "kebeles_woreda_id_fkey" FOREIGN KEY ("woreda_id") REFERENCES "woredas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crop_types" ADD CONSTRAINT "crop_types_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "crop_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unions" ADD CONSTRAINT "unions_woreda_id_fkey" FOREIGN KEY ("woreda_id") REFERENCES "woredas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destinations" ADD CONSTRAINT "destinations_woreda_id_fkey" FOREIGN KEY ("woreda_id") REFERENCES "woredas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "primary_cooperatives" ADD CONSTRAINT "primary_cooperatives_union_id_fkey" FOREIGN KEY ("union_id") REFERENCES "unions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "primary_cooperatives" ADD CONSTRAINT "primary_cooperatives_kebele_id_fkey" FOREIGN KEY ("kebele_id") REFERENCES "kebeles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
