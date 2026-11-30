<?php

use App\Http\Controllers\SerasiController;
use Illuminate\Support\Facades\Route;

Route::get('/', [SerasiController::class, 'index'])->name('serasi.index');