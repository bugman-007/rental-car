-- CreateEnum
CREATE TYPE "public"."RentalStatus" AS ENUM ('Draft', 'Active', 'Returned');

-- CreateEnum
CREATE TYPE "public"."VehicleStatus" AS ENUM ('Active', 'Rented');

-- CreateTable
CREATE TABLE "public"."cars" (
    "id" TEXT NOT NULL,
    "odometer" INTEGER NOT NULL,
    "status" "public"."VehicleStatus" NOT NULL DEFAULT 'Active',

    CONSTRAINT "cars_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."rentals" (
    "id" TEXT NOT NULL,
    "carId" TEXT NOT NULL,
    "customerEmail" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "returnedAt" TIMESTAMP(3),
    "odometerStart" INTEGER NOT NULL,
    "odometerEnd" INTEGER,
    "damageReport" TEXT,
    "status" "public"."RentalStatus" NOT NULL DEFAULT 'Draft',

    CONSTRAINT "rentals_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."rentals" ADD CONSTRAINT "rentals_carId_fkey" FOREIGN KEY ("carId") REFERENCES "public"."cars"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
