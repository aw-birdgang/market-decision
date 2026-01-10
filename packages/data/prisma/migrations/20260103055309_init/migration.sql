-- CreateEnum
CREATE TYPE "AssetType" AS ENUM ('CRYPTO', 'STOCK');

-- CreateEnum
CREATE TYPE "Timeframe" AS ENUM ('M15', 'H1', 'H4', 'D1', 'W1');

-- CreateEnum
CREATE TYPE "IndicatorType" AS ENUM ('RSI', 'MACD', 'MA', 'ATR', 'VOLUME', 'FUNDING_RATE', 'OPEN_INTEREST');

-- CreateEnum
CREATE TYPE "SignalType" AS ENUM ('OVERHEAT', 'TREND_CHANGE', 'RISK_WARNING', 'OPPORTUNITY');

-- CreateEnum
CREATE TYPE "SignalLevel" AS ENUM ('ENTRY_CONSIDER', 'WAIT', 'RISK_WARNING');

-- CreateTable
CREATE TABLE "Asset" (
    "id" TEXT NOT NULL,
    "symbol" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "assetType" "AssetType" NOT NULL,
    "exchange" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Metric" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "volume" DOUBLE PRECISION,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "timeframe" "Timeframe" NOT NULL,
    "rawData" JSONB,

    CONSTRAINT "Metric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Indicator" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "metricId" TEXT,
    "type" "IndicatorType" NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "timeframe" "Timeframe" NOT NULL,
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Indicator_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Signal" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "type" "SignalType" NOT NULL,
    "level" "SignalLevel" NOT NULL,
    "message" TEXT NOT NULL,
    "indicators" JSONB NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Signal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Consensus" (
    "id" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "indicators" JSONB NOT NULL,
    "timeframe" "Timeframe" NOT NULL,
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Consensus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Watchlist" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Watchlist_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Asset_symbol_key" ON "Asset"("symbol");

-- CreateIndex
CREATE INDEX "Asset_assetType_idx" ON "Asset"("assetType");

-- CreateIndex
CREATE INDEX "Asset_symbol_idx" ON "Asset"("symbol");

-- CreateIndex
CREATE INDEX "Metric_assetId_timestamp_idx" ON "Metric"("assetId", "timestamp");

-- CreateIndex
CREATE INDEX "Metric_assetId_timeframe_idx" ON "Metric"("assetId", "timeframe");

-- CreateIndex
CREATE INDEX "Indicator_assetId_type_timeframe_idx" ON "Indicator"("assetId", "type", "timeframe");

-- CreateIndex
CREATE INDEX "Signal_assetId_timestamp_idx" ON "Signal"("assetId", "timestamp");

-- CreateIndex
CREATE INDEX "Signal_assetId_level_idx" ON "Signal"("assetId", "level");

-- CreateIndex
CREATE INDEX "Consensus_assetId_timeframe_idx" ON "Consensus"("assetId", "timeframe");

-- CreateIndex
CREATE INDEX "Watchlist_userId_idx" ON "Watchlist"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Watchlist_userId_assetId_key" ON "Watchlist"("userId", "assetId");

-- AddForeignKey
ALTER TABLE "Metric" ADD CONSTRAINT "Metric_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Indicator" ADD CONSTRAINT "Indicator_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Indicator" ADD CONSTRAINT "Indicator_metricId_fkey" FOREIGN KEY ("metricId") REFERENCES "Metric"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Signal" ADD CONSTRAINT "Signal_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Consensus" ADD CONSTRAINT "Consensus_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Watchlist" ADD CONSTRAINT "Watchlist_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
