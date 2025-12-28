<?php
// Envoi d'un e‑mail simple avec mail() contenant le récapitulatif de commande.
// Nécessite que la fonction mail() soit configurée (sendmail/SMTP côté serveur).

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store, must-revalidate');

try {
  $raw = file_get_contents('php://input');
  $data = json_decode($raw, true);
  if (!is_array($data)) throw new Exception('Payload invalide');

  $to = isset($data['to']) ? trim($data['to']) : '';
  $subject = isset($data['subject']) ? trim($data['subject']) : 'Confirmation de commande';
  $html = isset($data['html']) ? $data['html'] : '';

  if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Email destinataire invalide']);
    exit;
  }

  $headers = [];
  $headers[] = 'MIME-Version: 1.0';
  $headers[] = 'Content-type: text/html; charset=UTF-8';
  $headers[] = 'From: Boutique <no-reply@localhost>';

  $sent = @mail($to, $subject, $html, implode("\r\n", $headers));
  echo json_encode(['ok' => $sent ? true : false]);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'Erreur serveur']);
}
?>

