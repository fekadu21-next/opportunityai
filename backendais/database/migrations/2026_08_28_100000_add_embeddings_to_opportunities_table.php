<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $driver = Schema::getConnection()->getDriverName();
        $dimensions = max(1, (int) config('services.gemini.embedding_dimensions', 768));

        if ($driver === 'pgsql') {
            DB::statement('CREATE EXTENSION IF NOT EXISTS vector');
        }

        Schema::table('opportunities', function (Blueprint $table) {
            if (!Schema::hasColumn('opportunities', 'embedding_model')) {
                $table->string('embedding_model')->nullable();
                $table->string('embedding_version')->nullable();
                $table->timestamp('embedding_generated_at')->nullable();
                $table->index('embedding_model');
                $table->index('embedding_generated_at');
            }
        });

        if (!Schema::hasColumn('opportunities', 'embedding')) {
            if ($driver === 'pgsql') {
                DB::statement("ALTER TABLE opportunities ADD COLUMN embedding vector({$dimensions})");
            } else {
                Schema::table('opportunities', function (Blueprint $table) {
                    $table->json('embedding')->nullable();
                });
            }
        } elseif ($driver === 'pgsql') {
            $this->convertJsonEmbeddingToVector($dimensions);
        }

        if ($driver === 'pgsql') {
            $this->createVectorIndex();
        }
    }

    public function down(): void
    {
        $driver = Schema::getConnection()->getDriverName();

        if ($driver === 'pgsql') {
            DB::statement('DROP INDEX IF EXISTS opportunities_embedding_cosine_idx');
        }

        Schema::table('opportunities', function (Blueprint $table) {
            if (Schema::hasColumn('opportunities', 'embedding_model')) {
                $table->dropIndex(['embedding_model']);
            }
            if (Schema::hasColumn('opportunities', 'embedding_generated_at')) {
                $table->dropIndex(['embedding_generated_at']);
            }

            $columns = array_values(array_filter([
                Schema::hasColumn('opportunities', 'embedding') ? 'embedding' : null,
                Schema::hasColumn('opportunities', 'embedding_model') ? 'embedding_model' : null,
                Schema::hasColumn('opportunities', 'embedding_version') ? 'embedding_version' : null,
                Schema::hasColumn('opportunities', 'embedding_generated_at') ? 'embedding_generated_at' : null,
            ]));

            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }

    protected function convertJsonEmbeddingToVector(int $dimensions): void
    {
        $column = DB::selectOne("
            SELECT data_type, udt_name
            FROM information_schema.columns
            WHERE table_schema = current_schema()
              AND table_name = 'opportunities'
              AND column_name = 'embedding'
        ");

        if (!$column) {
            return;
        }

        $udt = strtolower((string) ($column->udt_name ?? ''));
        $dataType = strtolower((string) ($column->data_type ?? ''));

        if ($udt === 'vector') {
            return;
        }

        if (!in_array($dataType, ['json', 'jsonb', 'text', 'character varying'], true)) {
            return;
        }

        DB::statement("ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS embedding_vector vector({$dimensions})");
        DB::statement("
            UPDATE opportunities
            SET embedding_vector = REPLACE(REPLACE(embedding::text, '[', '['), ']', ']')::vector
            WHERE embedding IS NOT NULL
        ");
        DB::statement('ALTER TABLE opportunities DROP COLUMN embedding');
        DB::statement('ALTER TABLE opportunities RENAME COLUMN embedding_vector TO embedding');
    }

    protected function createVectorIndex(): void
    {
        try {
            DB::statement('CREATE INDEX IF NOT EXISTS opportunities_embedding_cosine_idx ON opportunities USING hnsw (embedding vector_cosine_ops)');
        } catch (\Throwable $e) {
            try {
                DB::statement('CREATE INDEX IF NOT EXISTS opportunities_embedding_cosine_idx ON opportunities USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100)');
            } catch (\Throwable $ignored) {
                // Index creation is optional; sequential scan still works for small datasets.
            }
        }
    }
};
