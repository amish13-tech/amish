from flask import Flask, request, jsonify
from flask_cors import CORS
import stripe

app = Flask(__name__)
CORS(app)  # autorise les requêtes depuis ton site Shopify

# 🔑 Remplace par ta clé secrète Stripe (commence par sk_live_...)
stripe.api_key = "sk_live_METS_TA_CLE_ICI"

# Mapping nom produit → price_id Stripe
PRODUCTS = {
    "Lunette Bodrum":     "price_1TSDDID5KvzXZyesOeKgTCB9",
    "Lunette Bodrum 2":   "price_1TSE3eD5KvzXZyesbtiF0nyb",
    "Lunette Bodrum 3":   "price_1TSE6oD5KvzXZyesjn6vg6sZ",
    "Lunette Bodrum 4":   "price_1TSE7ED5KvzXZyesd059Ejbw",
    "Lunette Bodrum 5":   "price_1TSE88D5KvzXZyesfB8GouKx",
    "Lunette Bodrum 6":   "price_1TSE9mD5KvzXZyesVG1Jfv29",
    "Lunette Bodrum 7":   "price_1TSEAYD5KvzXZyeswcA7aHnV",
    "Lunette Bodrum 8":   "price_1TSEAqD5KvzXZyesnHm8dca9",
    "Lunette Bento":      "price_1TSECyD5KvzXZyes6fCb6Oi0",
    "Lunette Bento 2":    "price_1TSEDPD5KvzXZyesgpBDHICq",
    "Lunette Bento 3":    "price_1TSEDlD5KvzXZyes6SkdapV8",
    "Lunette Espion":     "price_1TSEMmD5KvzXZyesXJpn5Ax5",
    "Lunette Espion 2":   "price_1TSEFVD5KvzXZyes4vw2RUwQ",
    "Lunette Espion 3":   "price_1TSEFAD5KvzXZyeshCHmyiTQ",
    "Lunette Marbella":   "price_1TSEq7D5KvzXZyesTsmJ5vEd",
    "Lunette Marbella 2": "price_1TSEqZD5KvzXZyesWiNQRSi4",
    "Lunette Marseille":  "price_1TSEs7D5KvzXZyesituRUHdH",
    "Lunette Marseille 2":"price_1TSEsYD5KvzXZyes3lGp7xOV",
    "Lunette Marseille 3":"price_1TSEtAD5KvzXZyesxGpfKEuJ",
    "Lunette Marseille 4":"price_1TSEtSD5KvzXZyesCk39S5nW",
    "Lunette Marseille 5":"price_1TSEtlD5KvzXZyesDbbrh0V4",
    "Lunette Marseille 6":"price_1TSEu1D5KvzXZyesoXKQJmbB",
    "Lunette Marseille 7":"price_1TSEuHD5KvzXZyesQ1h8aEDy",
    "Lunette Miami":      "price_1TSF5FD5KvzXZyes1QRUCcBG",
    "Lunette Miami 2":    "price_1TSF4yD5KvzXZyesN3W8fSTx",
    "Lunette Miami 3":    "price_1TSF4iD5KvzXZyesJ0KImKJL",
    "Lunette Miami 4":    "price_1TSF4RD5KvzXZyeslolEZaMF",
    "Lunette Miami 5":    "price_1TSF3CD5KvzXZyesqVXF31tI",
    "Lunette Miami 6":    "price_1TSF2dD5KvzXZyesTUwFAzSw",
    "Lunette Octo":       "price_1TSF5xD5KvzXZyesk2FepKar",
    "Lunette Octo 2":     "price_1TSF6zD5KvzXZyesbGL4WwTh",
    "Lunette Octo 3":     "price_1TSF7HD5KvzXZyesvxaDOExm",
    "Lunette Octo 4":     "price_1TSF7ZD5KvzXZyesDLiRx9KX",
    "Lunette Octo 5":     "price_1TSF7tD5KvzXZyesUaPxeZpi",
    "Lunette Octo 6":     "price_1TSF8OD5KvzXZyesOIrpJicr",
    "Lunette Prad":       "price_1TSF9iD5KvzXZyes67TiCrYe",
    "Lunette Prad 2":     "price_1TSFA1D5KvzXZyesaIqsNwZH",
    "Lunette Oslow 2":    "price_1TSFAaD5KvzXZyesr87a4w5E",
    "Lunette Oslow 3":    "price_1TSFAyD5KvzXZyeszcQHaKkO",
    "Lunette Oslow":      "price_1TSFBED5KvzXZyes0t42MqCj",
    "Lunette Tokyo":      "price_1TSFBvD5KvzXZyesEMlaVOA5",
    "Lunette Tokyo 2":    "price_1TSFCED5KvzXZyesxasivT4N",
    "Lunette Tokyo 3":    "price_1TSFCVD5KvzXZyesUcChp8ko",
    "Lunette Viper":      "price_1TSFEuD5KvzXZyesXo3mbgk3",
    "Lunette Viper 2":    "price_1TSFGbD5KvzXZyesdijWfWwi",
    "Lunette Viper 3":    "price_1TSFGsD5KvzXZyesfWGTA18L",
    "Lunette Viper 4":    "price_1TSFH8D5KvzXZyes30xTMuCm",
    "Lunette Viper 5":    "price_1TSFHeD5KvzXZyes8K0sFwIZ",
    "Lunette Viper 6":    "price_1TSFHvD5KvzXZyescpC0Avaz",
    "Lunette Viper 7":    "price_1TSFIBD5KvzXZyesDsVlkW5X",
}

@app.route("/create-checkout-session", methods=["POST"])
def create_checkout():
    try:
        data = request.json
        panier = data.get("items", [])

        if not panier:
            return jsonify({"error": "Panier vide"}), 400

        line_items = []
        for item in panier:
            price_id = item.get("price_id")
            quantity = item.get("quantity", 1)
            if price_id:
                line_items.append({
                    "price": price_id,
                    "quantity": quantity,
                })

        if not line_items:
            return jsonify({"error": "Aucun article valide"}), 400

        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=line_items,
            mode="payment",
            # ✏️ Remplace par tes vraies URLs
            success_url="https://www.vzn-riviera.com/merci",
            cancel_url="https://www.vzn-riviera.com/",
            # Promotion 2 achetées = 1 offerte (ajoute l'ID de ta promo Stripe si tu en as une)
            # discounts=[{"coupon": "TON_COUPON_ID"}],
        )

        return jsonify({"url": session.url})

    except stripe.error.StripeError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})

if __name__ == "__main__":
    app.run(port=4242, debug=True)
