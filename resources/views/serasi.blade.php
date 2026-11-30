<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SERASI - Sistem Rekomendasi Smartphone</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{{ asset('css/style.css') }}">
</head>
<body>
  <div class="app">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-logos">
          <img src="{{ asset('images/images.jpg') }}" alt="Logo Informatika">
          <img src="{{ asset('images/UISI.png') }}" alt="Logo UISI">
        </div>
        <div class="brand-text">
          <b>SERASI</b>
          <small>Sistem Rekomendasi Smartphone</small>
        </div>
      </div>
      <nav id="nav"></nav>
      <div class="side-foot">
        <button class="icon-btn" id="themeBtn" title="Ganti tema">Mode Gelap</button>
      </div>
    </aside>
    <main class="main">
      <div id="stepper"></div>
      <div id="view"></div>
    </main>
  </div>

  <script src="{{ asset('js/data.js') }}"></script>
  <script src="{{ asset('js/script.js') }}"></script>
</body>
</html>