<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class SerasiController extends Controller
{
    public function index()
    {
        // Ganti array ini dengan query database (misal: Smartphone::all()) bila sudah memakai tabel
        $smartphones = [
            [
                'Merek' => 'Samsung',
                'Tipe' => 'Galaxy A55',
                'Tautan' => 'https://www.gsmarena.com/',
                'Harga' => 'Rp 5.499.000',
                'Kamera' => '50 MP',
                'RAM' => '8 GB',
                'Prosesor' => 'Exynos 1480',
                'Memori Penyimpanan' => '256 GB',
                'Kualitas Layar' => 'Super AMOLED',
                'Ukuran Layar' => '6.6 inch',
                'Desain' => '8.2 mm',
                'Baterai' => '5000 mAh',
                'Fitur Tambahan' => 'NFC, Fast Charging, Fingerprint',
            ],
            [
                'Merek' => 'Xiaomi',
                'Tipe' => 'Redmi Note 13 Pro',
                'Tautan' => 'https://www.gsmarena.com/',
                'Harga' => 'Rp 3.799.000',
                'Kamera' => '200 MP',
                'RAM' => '8 GB',
                'Prosesor' => 'Helio G99-Ultra',
                'Memori Penyimpanan' => '256 GB',
                'Kualitas Layar' => 'AMOLED',
                'Ukuran Layar' => '6.67 inch',
                'Desain' => '8.0 mm',
                'Baterai' => '5000 mAh',
                'Fitur Tambahan' => 'NFC, Fast Charging, Fingerprint',
            ],
        ];

        return view('serasi', compact('smartphones'));
    }
}