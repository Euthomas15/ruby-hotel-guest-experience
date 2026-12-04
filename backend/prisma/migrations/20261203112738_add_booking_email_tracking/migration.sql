-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "confirmationEmailSentAt" TIMESTAMP(3),
ADD COLUMN     "confirmationEmailStatus" TEXT NOT NULL DEFAULT 'pending';
