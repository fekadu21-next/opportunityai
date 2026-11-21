@echo off
REM OpportunityAI - Laravel scheduler tick (called by Task Scheduler every minute)
cd /d "%~dp0.."
"C:\xampp\php\php.exe" artisan schedule:run