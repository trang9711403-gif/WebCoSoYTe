-- AlterTable
ALTER TABLE "facilities" ADD COLUMN "mapillary_has_coverage" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "facilities" ADD COLUMN "mapillary_image_id" TEXT;
ALTER TABLE "facilities" ADD COLUMN "mapillary_distance_m" DECIMAL(10,2);
ALTER TABLE "facilities" ADD COLUMN "mapillary_checked_at" TIMESTAMP(3);
