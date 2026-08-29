<?php

namespace App\Casts;

use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;

class EmbeddingVector implements CastsAttributes
{
    public function get(Model $model, string $key, mixed $value, array $attributes): ?array
    {
        if ($value === null || $value === '') {
            return null;
        }

        if (is_array($value)) {
            return array_values(array_map('floatval', $value));
        }

        if (is_resource($value)) {
            $value = stream_get_contents($value) ?: '';
        }

        $decoded = json_decode((string) $value, true);
        if (is_array($decoded)) {
            return array_values(array_map('floatval', $decoded));
        }

        $trimmed = trim((string) $value, "[] \t\n\r\0\x0B");
        if ($trimmed === '') {
            return null;
        }

        return array_values(array_map('floatval', explode(',', $trimmed)));
    }

    public function set(Model $model, string $key, mixed $value, array $attributes): mixed
    {
        if ($value === null || $value === []) {
            return null;
        }

        if (is_string($value)) {
            $decoded = json_decode($value, true);
            $value = is_array($decoded) ? $decoded : $this->parseLiteral($value);
        }

        if (!is_array($value) || $value === []) {
            return null;
        }

        $floats = array_values(array_map('floatval', $value));

        if ($model->getConnection()->getDriverName() === 'pgsql') {
            return '[' . implode(',', $floats) . ']';
        }

        return json_encode($floats);
    }

    protected function parseLiteral(string $value): array
    {
        $trimmed = trim($value, "[] \t\n\r\0\x0B");
        if ($trimmed === '') {
            return [];
        }

        return array_map('floatval', explode(',', $trimmed));
    }
}
