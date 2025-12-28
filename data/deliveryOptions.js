// Options de livraison disponibles (jours et coût en centimes FCFA)
export const deliveryOptions = [{
  id: '1',
  deliveryDays: 7,
  priceCents: 0
}, {
  id: '2',
  deliveryDays: 3,
  priceCents: 499
}, {
  id: '3',
  deliveryDays: 1,
  priceCents: 999
}];

// Récupère une option par son identifiant (ou la 1ère par défaut)
export function getDeliveryOption(deliveryOptionId) {
  let deliveryOption;

  deliveryOptions.forEach((option) => {
    if (option.id === deliveryOptionId) {
      deliveryOption = option;
    }
  });

  return deliveryOption || deliveryOptions[0];
}

// Calcule une date de livraison en jours ouvrés (ignore samedi/dimanche)
export function addBusinessDays(fromDate, days) {
  const date = new Date(fromDate.getTime());
  let remaining = Number(days) || 0;
  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day === 0 || day === 6) {
      // Ignore les week‑ends
      continue;
    }
    remaining -= 1;
  }
  return date;
}

// Renvoie la date ETA à partir d'une option (en jours) et d'une date de départ
export function calculateDeliveryDate(deliveryOption, startDate = new Date()) {
  if (!deliveryOption || typeof deliveryOption.deliveryDays !== 'number') {
    return new Date(startDate.getTime());
  }
  return addBusinessDays(startDate, deliveryOption.deliveryDays);
}
