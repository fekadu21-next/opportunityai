@echo off
REM ============================================================
REM OpportunityAI - Scheduled Opportunity Sync (Windows Task Scheduler)
REM Run this every 6 hours to:
REM   1) Discover + validate + save new opportunities from the web
REM   2) Generate embeddings for any new opportunities
REM   3) Mark past-deadline opportunities as expired (hide, keep history)
REM
REM Point Windows Task Scheduler at this file (or at php artisan directly).
REM ============================================================

SET BASE=%~dp0..
SET PHP=php
SET LOG=%BASE%\storage\logs\sync-%date:~-4%%date:~4,2%%date:~7,2%-%time:~0,2%%time:~3,2%.log

cd /d "%BASE%"

echo [%date% %time%] Starting OpportunityAI sync... >> "%LOG%"

echo [%date% %time%] 1/3 Discovering opportunities... >> "%LOG%"
"%PHP%" artisan opportunities:discover >> "%LOG%" 2>&1

echo [%date% %time%] 2/3 Generating embeddings... >> "%LOG%"
"%PHP%" artisan opportunities:generate-embeddings >> "%LOG%" 2>&1

echo [%date% %time%] 3/3 Updating deadlines... >> "%LOG%"
"%PHP%" artisan opportunities:update-deadlines >> "%LOG%" 2>&1

echo [%date% %time%] Sync complete. >> "%LOG%"
