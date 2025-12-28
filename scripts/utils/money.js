// Formate un montant entier (sans décimales, sans séparateurs) puis ajoute " FCFA"
// Exemple : priceCents = 22000 => "22000 FCFA"
export function formatCurrency(priceCents) {
  const n = Number(priceCents);
  const whole = Number.isFinite(n) ? Math.round(n) : 0;
  return `${whole} FCFA`;
}

export default formatCurrency;
