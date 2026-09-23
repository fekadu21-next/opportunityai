<?php

namespace App\Http\Controllers;

use App\Models\FieldOfStudy;
use Illuminate\Http\Request;

class FieldOfStudyController extends Controller
{
    public function index()
    {
        return response()->json(FieldOfStudy::orderBy('name', 'asc')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:field_of_studies',
            'category' => 'nullable|string|max:255',
        ]);

        $field = FieldOfStudy::create($validated);
        return response()->json($field, 201);
    }

    public function show(string $id)
    {
        $field = FieldOfStudy::findOrFail($id);
        return response()->json($field);
    }

    public function update(Request $request, string $id)
    {
        $field = FieldOfStudy::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:field_of_studies,name,' . $field->id,
            'category' => 'nullable|string|max:255',
        ]);

        $field->update($validated);
        return response()->json($field);
    }

    public function destroy(string $id)
    {
        $field = FieldOfStudy::findOrFail($id);
        $field->delete();
        return response()->json(['message' => 'Field of study deleted successfully']);
    }
}
