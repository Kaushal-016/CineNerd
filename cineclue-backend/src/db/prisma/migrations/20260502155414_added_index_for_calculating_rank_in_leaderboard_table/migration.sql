-- CreateIndex
CREATE INDEX "Leaderboard_period_gameType_totalScore_idx" ON "Leaderboard"("period", "gameType", "totalScore");
