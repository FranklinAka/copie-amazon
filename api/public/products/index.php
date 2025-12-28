<?php
// API publique mock: retourne la liste des produits au format JSON.
// Sert de pont simple pour que le front puisse consommer /api/public/products
// sans backend Laravel en place. Fonctionne sous XAMPP/Apache avec PHP activé.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store, must-revalidate');

$root = dirname(__DIR__, 2); // remonte de api/public jusqu'à la racine du projet
$jsonPath = $root . DIRECTORY_SEPARATOR . 'backend' . DIRECTORY_SEPARATOR . 'products.json';

if (!file_exists($jsonPath)) {
  http_response_code(500);
  echo json_encode([ 'error' => 'products.json introuvable' ], JSON_UNESCAPED_UNICODE);
  exit;
}

$content = file_get_contents($jsonPath);
if ($content === false) {
  http_response_code(500);
  echo json_encode([ 'error' => 'Lecture du fichier produits impossible' ], JSON_UNESCAPED_UNICODE);
  exit;
}

echo $content;
?>