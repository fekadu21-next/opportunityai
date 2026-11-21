@echo off
REM ============================================================
REM OpportunityAI - Queue Workers (Windows)
REM Ensures the discovery/embeddings queue workers are running.
REM Utilizes scripts\ensure_queue_workers.ps1 which is idempotent:
REM it starts exactly the right number of workers (never more).
REM
REM   discovery   -> RunDiscoveryJob (SerpAPI + extraction + save) -- HIGH priority
REM   default     -> ExtractOpportunityJob (scheduled/sweep pipeline)
REM   embeddings  -> GenerateOpportunityEmbedding (Gemini -> pgvector)
REM
REM Run manually, or register in Task Scheduler:
REM   Trigger:  At logon + every 5 minutes
REM   Program:  powershell.exe
REM   Add args: -NoProfile -ExecutionPolicy Bypass -File "%~dp0ensure_queue_workers.ps1"
REM ============================================================

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0ensure_queue_workers.ps1"