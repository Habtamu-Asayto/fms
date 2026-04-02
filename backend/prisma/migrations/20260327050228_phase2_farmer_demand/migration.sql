-- CreateTable
CREATE TABLE "farmers" (
    "id" UUID NOT NULL,
    "unique_id" VARCHAR(30) NOT NULL,
    "full_name" VARCHAR(200) NOT NULL,
    "sex" VARCHAR(10) NOT NULL,
    "age" INTEGER NOT NULL,
    "mobile_number" VARCHAR(20) NOT NULL,
    "address" VARCHAR(500),
    "land_size" DECIMAL(10,2) NOT NULL,
    "kebele_id" UUID NOT NULL,
    "photo_url" VARCHAR(500),
    "land_certificate_url" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "farmers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farmer_demands" (
    "id" UUID NOT NULL,
    "farmer_id" UUID NOT NULL,
    "budget_year_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "farmer_demands_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farmer_demand_seasons" (
    "id" UUID NOT NULL,
    "farmer_demand_id" UUID NOT NULL,
    "season_id" UUID NOT NULL,

    CONSTRAINT "farmer_demand_seasons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demand_items" (
    "id" UUID NOT NULL,
    "farmer_demand_id" UUID NOT NULL,
    "fertilizer_type_id" UUID NOT NULL,
    "crop_type_id" UUID,
    "amount_qt" DECIMAL(10,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "demand_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stop_adjustments" (
    "id" UUID NOT NULL,
    "woreda_id" UUID NOT NULL,
    "kebele_id" UUID,
    "is_stopped" BOOLEAN NOT NULL DEFAULT true,
    "reason" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" UUID,
    "updated_by" UUID,

    CONSTRAINT "stop_adjustments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "farmers_unique_id_key" ON "farmers"("unique_id");

-- CreateIndex
CREATE INDEX "farmers_kebele_id_idx" ON "farmers"("kebele_id");

-- CreateIndex
CREATE INDEX "farmers_mobile_number_idx" ON "farmers"("mobile_number");

-- CreateIndex
CREATE INDEX "farmers_unique_id_idx" ON "farmers"("unique_id");

-- CreateIndex
CREATE INDEX "farmers_deleted_at_idx" ON "farmers"("deleted_at");

-- CreateIndex
CREATE INDEX "farmers_full_name_idx" ON "farmers"("full_name");

-- CreateIndex
CREATE INDEX "farmer_demands_farmer_id_idx" ON "farmer_demands"("farmer_id");

-- CreateIndex
CREATE INDEX "farmer_demands_budget_year_id_idx" ON "farmer_demands"("budget_year_id");

-- CreateIndex
CREATE INDEX "farmer_demands_deleted_at_idx" ON "farmer_demands"("deleted_at");

-- CreateIndex
CREATE INDEX "farmer_demand_seasons_farmer_demand_id_idx" ON "farmer_demand_seasons"("farmer_demand_id");

-- CreateIndex
CREATE INDEX "farmer_demand_seasons_season_id_idx" ON "farmer_demand_seasons"("season_id");

-- CreateIndex
CREATE UNIQUE INDEX "farmer_demand_seasons_farmer_demand_id_season_id_key" ON "farmer_demand_seasons"("farmer_demand_id", "season_id");

-- CreateIndex
CREATE INDEX "demand_items_farmer_demand_id_idx" ON "demand_items"("farmer_demand_id");

-- CreateIndex
CREATE INDEX "demand_items_fertilizer_type_id_idx" ON "demand_items"("fertilizer_type_id");

-- CreateIndex
CREATE INDEX "demand_items_crop_type_id_idx" ON "demand_items"("crop_type_id");

-- CreateIndex
CREATE INDEX "stop_adjustments_woreda_id_idx" ON "stop_adjustments"("woreda_id");

-- CreateIndex
CREATE INDEX "stop_adjustments_kebele_id_idx" ON "stop_adjustments"("kebele_id");

-- CreateIndex
CREATE UNIQUE INDEX "stop_adjustments_woreda_id_kebele_id_key" ON "stop_adjustments"("woreda_id", "kebele_id");

-- AddForeignKey
ALTER TABLE "farmers" ADD CONSTRAINT "farmers_kebele_id_fkey" FOREIGN KEY ("kebele_id") REFERENCES "kebeles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmer_demands" ADD CONSTRAINT "farmer_demands_farmer_id_fkey" FOREIGN KEY ("farmer_id") REFERENCES "farmers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmer_demands" ADD CONSTRAINT "farmer_demands_budget_year_id_fkey" FOREIGN KEY ("budget_year_id") REFERENCES "budget_years"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmer_demand_seasons" ADD CONSTRAINT "farmer_demand_seasons_farmer_demand_id_fkey" FOREIGN KEY ("farmer_demand_id") REFERENCES "farmer_demands"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmer_demand_seasons" ADD CONSTRAINT "farmer_demand_seasons_season_id_fkey" FOREIGN KEY ("season_id") REFERENCES "seasons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demand_items" ADD CONSTRAINT "demand_items_farmer_demand_id_fkey" FOREIGN KEY ("farmer_demand_id") REFERENCES "farmer_demands"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demand_items" ADD CONSTRAINT "demand_items_fertilizer_type_id_fkey" FOREIGN KEY ("fertilizer_type_id") REFERENCES "fertilizer_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demand_items" ADD CONSTRAINT "demand_items_crop_type_id_fkey" FOREIGN KEY ("crop_type_id") REFERENCES "crop_types"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stop_adjustments" ADD CONSTRAINT "stop_adjustments_woreda_id_fkey" FOREIGN KEY ("woreda_id") REFERENCES "woredas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stop_adjustments" ADD CONSTRAINT "stop_adjustments_kebele_id_fkey" FOREIGN KEY ("kebele_id") REFERENCES "kebeles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
