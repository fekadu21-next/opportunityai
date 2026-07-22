<?php

$migrationsDir = __DIR__ . '/database/migrations/';
$modelsDir = __DIR__ . '/app/Models/';

$migrations = [
    '2026_07_13_075419_create_saved_opportunities_table.php' => <<<'EOD'
<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('saved_opportunities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('opportunity_id')->constrained()->cascadeOnDelete();
            $table->timestamp('saved_at')->useCurrent();
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('saved_opportunities');
    }
};
EOD,
    '2026_07_13_075420_create_applications_table.php' => <<<'EOD'
<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('opportunity_id')->constrained()->cascadeOnDelete();
            $table->enum('status', ['Saved', 'Applied', 'Interview', 'Accepted', 'Rejected'])->default('Applied');
            $table->text('notes')->nullable();
            $table->timestamp('applied_at')->useCurrent();
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('applications');
    }
};
EOD,
    '2026_07_13_075422_create_recommendations_table.php' => <<<'EOD'
<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('recommendations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('opportunity_id')->constrained()->cascadeOnDelete();
            $table->integer('match_score')->default(0);
            $table->text('reason')->nullable();
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('recommendations');
    }
};
EOD,
    '2026_07_13_075423_create_notifications_table.php' => <<<'EOD'
<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('message');
            $table->boolean('read')->default(false);
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('notifications');
    }
};
EOD,
    '2026_07_13_075424_create_search_queries_table.php' => <<<'EOD'
<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('search_queries', function (Blueprint $table) {
            $table->id();
            $table->string('query');
            $table->string('category')->nullable();
            $table->timestamp('last_run')->nullable();
            $table->boolean('active')->default(true);
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('search_queries');
    }
};
EOD,
    '2026_07_13_075426_create_search_results_table.php' => <<<'EOD'
<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('search_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('query_id')->constrained('search_queries')->cascadeOnDelete();
            $table->string('title');
            $table->text('url');
            $table->text('snippet')->nullable();
            $table->boolean('processed')->default(false);
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('search_results');
    }
};
EOD,
    '2026_07_13_075427_create_ai_processing_logs_table.php' => <<<'EOD'
<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('ai_processing_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('search_result_id')->constrained()->cascadeOnDelete();
            $table->string('processing_status')->default('pending');
            $table->integer('confidence')->nullable();
            $table->integer('tokens_used')->nullable();
            $table->decimal('processing_time', 8, 2)->nullable();
            $table->text('error_message')->nullable();
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('ai_processing_logs');
    }
};
EOD
];

$models = [
    'SavedOpportunity.php' => <<<'EOD'
<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class SavedOpportunity extends Model {
    protected $fillable = ['user_id', 'opportunity_id', 'saved_at'];
    public function user() { return $this->belongsTo(User::class); }
    public function opportunity() { return $this->belongsTo(Opportunity::class); }
}
EOD,
    'Application.php' => <<<'EOD'
<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Application extends Model {
    protected $fillable = ['user_id', 'opportunity_id', 'status', 'notes', 'applied_at'];
    public function user() { return $this->belongsTo(User::class); }
    public function opportunity() { return $this->belongsTo(Opportunity::class); }
}
EOD,
    'Recommendation.php' => <<<'EOD'
<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Recommendation extends Model {
    protected $fillable = ['user_id', 'opportunity_id', 'match_score', 'reason'];
    public function user() { return $this->belongsTo(User::class); }
    public function opportunity() { return $this->belongsTo(Opportunity::class); }
}
EOD,
    'Notification.php' => <<<'EOD'
<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Notification extends Model {
    protected $fillable = ['user_id', 'title', 'message', 'read'];
    public function user() { return $this->belongsTo(User::class); }
}
EOD,
    'SearchQuery.php' => <<<'EOD'
<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class SearchQuery extends Model {
    protected $fillable = ['query', 'category', 'last_run', 'active'];
    public function searchResults() { return $this->hasMany(SearchResult::class, 'query_id'); }
}
EOD,
    'SearchResult.php' => <<<'EOD'
<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class SearchResult extends Model {
    protected $fillable = ['query_id', 'title', 'url', 'snippet', 'processed'];
    public function searchQuery() { return $this->belongsTo(SearchQuery::class, 'query_id'); }
    public function aiProcessingLogs() { return $this->hasMany(AiProcessingLog::class); }
}
EOD,
    'AiProcessingLog.php' => <<<'EOD'
<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class AiProcessingLog extends Model {
    protected $fillable = ['search_result_id', 'processing_status', 'confidence', 'tokens_used', 'processing_time', 'error_message'];
    public function searchResult() { return $this->belongsTo(SearchResult::class); }
}
EOD
];

foreach ($migrations as $file => $content) {
    file_put_contents($migrationsDir . $file, $content);
}

foreach ($models as $file => $content) {
    file_put_contents($modelsDir . $file, $content);
}

echo "Files updated successfully.\n";
