# Evade delivery design

Reuse the existing Expo game, art, engine and stores across iOS, Android and web. Keep app identity until store ownership and registered products are checked. Local play remains available without an account. Add platform services only when real account configuration is available.

Purchases must come from completed store transactions, use productId rather than transaction id, acknowledge/finish transactions, avoid duplicate grants, and fail closed when verification is unavailable. No simulated ad earns a production reward. Missing live ad identifiers disable ads rather than send placeholder requests.

Keep configuration and data isolated to Evade. Never reuse credentials or infrastructure from other projects. Physical tests, authenticated store tests and production releases are separate delivery gates.
