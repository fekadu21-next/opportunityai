@echo off
REM ============================================================
REM OpportunityAI - Queue Worker (Windows)
REM Processes background jobs needed by live web discovery:
REM   discovery   -> RunDiscoveryJob (SerpAPI + extraction + save) -- HIGH priority
REM   default     -> ExtractOpportunityJob (scheduled pipeline)
REM   embeddings  -> GenerateOpportunityEmbedding (Gemini -> pgvector)
REM
REM Run this so user-triggered web discovery completes in the
REM background while search responses stay fast (two-stage flow).
REM Keep it running, or add to Task Scheduler at logon:
REM   Program:  C:\path\to\php.exe
REM   Add args: %~dp0..\artisan queue:work --queue=discovery,default,embeddings --tries=1
REM ============================================================

SET BASE=%~dp0..
cd /d "%BASE%"

echo [%date% %time%] Starting queue worker (discovery,default,embeddings)...
php artisan queue:work --queue=discovery,default,embeddings --tries=1