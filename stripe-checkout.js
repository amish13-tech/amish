// ============================================================
// VZN RIVIERA — Intégration Stripe Checkout multi-articles
// À coller dans le fichier JS de ton thème Shopify
// ============================================================

// 🔗 URL de ton serveur Flask (à remplacer après déploiement sur Railway)
const SERVEUR_URL = "https://TON-SERVEUR.up.railway.app";

// Mapping nom produit Shopify → price_id Stripe
const PRICE_IDS = {
  "Lunette Bodrum":      "price_1TSDDID5KvzXZyesOeKgTCB9",
  "Lunette Bodrum 2":    "price_1TSE3eD5KvzXZyesbtiF0nyb",
  "Lunette Bodrum 3":    "price_1TSE6oD5KvzXZyesjn6vg6sZ",
  "Lunette Bodrum 4":    "price_1TSE7ED5KvzXZyesd059Ejbw",
  "Lunette Bodrum 5":    "price_1TSE88D5KvzXZyesfB8GouKx",
  "Lunette Bodrum 6":    "price_1TSE9mD5KvzXZyesVG1Jfv29",
  "Lunette Bodrum 7":    "price_1TSEAYD5KvzXZyeswcA7aHnV",
  "Lunette Bodrum 8":    "price_1TSEAqD5KvzXZyesnHm8dca9",
  "Lunette Bento":       "price_1TSECyD5KvzXZyes6fCb6Oi0",
  "Lunette Bento 2":     "price_1TSEDPD5KvzXZyesgpBDHICq",
  "Lunette Bento 3":     "price_1TSEDlD5KvzXZyes6SkdapV8",
  "Lunette Espion":      "price_1TSEMmD5KvzXZyesXJpn5Ax5",
  "Lunette Espion 2":    "price_1TSEFVD5KvzXZyes4vw2RUwQ",
  "Lunette Espion 3":    "price_1TSEFAD5KvzXZyeshCHmyiTQ",
  "Lunette Marbella":    "price_1TSEq7D5KvzXZyesTsmJ5vEd",
  "Lunette Marbella 2":  "price_1TSEqZD5KvzXZyesWiNQRSi4",
  "Lunette Marseille":   "price_1TSEs7D5KvzXZyesituRUHdH",
  "Lunette Marseille 2": "price_1TSEsYD5KvzXZyes3lGp7xOV",
  "Lunette Marseille 3": "price_1TSEtAD5KvzXZyesxGpfKEuJ",
  "Lunette Marseille 4": "price_1TSEtSD5KvzXZyesCk39S5nW",
  "Lunette Marseille 5": "price_1TSEtlD5KvzXZyesDbbrh0V4",
  "Lunette Marseille 6": "price_1TSEu1D5KvzXZyesoXKQJmbB",
  "Lunette Marseille 7": "price_1TSEuHD5KvzXZyesQ1h8aEDy",
  "Lunette Miami":       "price_1TSF5FD5KvzXZyes1QRUCcBG",
  "Lunette Miami 2":     "price_1TSF4yD5KvzXZyesN3W8fSTx",
  "Lunette Miami 3":     "price_1TSF4iD5KvzXZyesJ0KImKJL",
  "Lunette Miami 4":     "price_1TSF4RD5KvzXZyeslolEZaMF",
  "Lunette Miami 5":     "price_1TSF3CD5KvzXZyesqVXF31tI",
  "Lunette Miami 6":     "price_1TSF2dD5KvzXZyesTUwFAzSw",
  "Lunette Octo":        "price_1TSF5xD5KvzXZyesk2FepKar",
  "Lunette Octo 2":      "price_1TSF6zD5KvzXZyesbGL4WwTh",
  "Lunette Octo 3":      "price_1TSF7HD5KvzXZyesvxaDOExm",
  "Lunette Octo 4":      "price_1TSF7ZD5KvzXZyesDLiRx9KX",
  "Lunette Octo 5":      "price_1TSF7tD5KvzXZyesUaPxeZpi",
  "Lunette Octo 6":      "price_1TSF8OD5KvzXZyesOIrpJicr",
  "Lunette Prad":        "price_1TSF9iD5KvzXZyes67TiCrYe",
  "Lunette Prad 2":      "price_1TSFA1D5KvzXZyesaIqsNwZH",
  "Lunette Oslow":       "price_1TSFBED5KvzXZyes0t42MqCj",
  "Lunette Oslow 2":     "price_1TSFAaD5KvzXZyesr87a4w5E",
  "Lunette Oslow 3":     "price_1TSFAyD5KvzXZyeszcQHaKkO",
  "Lunette Tokyo":       "price_1TSFBvD5KvzXZyesEMlaVOA5",
  "Lunette Tokyo 2":     "price_1TSFCED5KvzXZyesxasivT4N",
  "Lunette Tokyo 3":     "price_1TSFCVD5KvzXZyesUcChp8ko",
  "Lunette Viper":       "price_1TSFEuD5KvzXZyesXo3mbgk3",
  "Lunette Viper 2":     "price_1TSFGbD5KvzXZyesdijWfWwi",
  "Lunette Viper 3":     "price_1TSFGsD5KvzXZyesfWGTA18L",
  "Lunette Viper 4":     "price_1TSFH8D5KvzXZyes30xTMuCm",
  "Lunette Viper 5":     "price_1TSFHeD5KvzXZyes8K0sFwIZ",
  "Lunette Viper 6":     "price_1TSFHvD5KvzXZyescpC0Avaz",
  "Lunette Viper 7":     "price_1TSFIBD5KvzXZyesDsVlkW5X",
};

// Fonction principale : appelée quand le client clique sur "Commander"
async function payerAvecStripe() {
  const bouton = document.querySelector("button[data-checkout], .cart__checkout-button, #checkout-btn");
  if (bouton) {
    bouton.disabled = true;
    bouton.textContent = "Redirection...";
  }

  try {
    // Récupère le panier Shopify via son API JSON
    const cartResponse = await fetch("/cart.js");
    const cart = await cartResponse.json();

    if (!cart.items || cart.items.length === 0) {
      alert("Votre panier est vide.");
      return;
    }

    // Construit la liste d'articles avec les price_id Stripe
    const items = [];
    for (const item of cart.items) {
      const priceId = PRICE_IDS[item.product_title] || PRICE_IDS["Lunette " + item.product_title];
      if (!priceId) {
        console.warn("Price ID introuvable pour :", item.product_title);
        continue;
      }
      items.push({
        price_id: priceId,
        quantity: item.quantity,
      });
    }

    if (items.length === 0) {
      alert("Aucun article reconnu dans le panier.");
      return;
    }

    // Envoie au serveur Flask
    const response = await fetch(`${SERVEUR_URL}/create-checkout-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });

    const data = await response.json();

    if (data.url) {
      window.location.href = data.url; // Redirige vers Stripe Checkout
    } else {
      alert("Erreur lors de la création du paiement : " + (data.error || "inconnue"));
    }

  } catch (err) {
    console.error("Erreur Stripe :", err);
    alert("Une erreur est survenue. Réessaie.");
  } finally {
    if (bouton) {
      bouton.disabled = false;
      bouton.textContent = "Commander";
    }
  }
}

// Attache la fonction au bouton "Commander" du panier
document.addEventListener("DOMContentLoaded", () => {
  // Sélecteurs possibles — ajuste si besoin selon ton thème Shopify
  const selectors = [
    "button[name='checkout']",
    ".cart__checkout-button",
    "[data-checkout-btn]",
    "#cart-checkout-btn",
  ];

  for (const sel of selectors) {
    const btn = document.querySelector(sel);
    if (btn) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        payerAvecStripe();
      });
      console.log("✅ Bouton Commander trouvé :", sel);
      break;
    }
  }
});
