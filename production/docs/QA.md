# QA checklist
Automated here: `npm run typecheck`, `npm run build`, `npm test` (logic tests).
Manual before go-live (real phone + desktop):
- [ ] Home/shop/product pages load; every category chip works; SAMPLE labels visible
- [ ] Cart add/remove/qty; wishlist toggle; totals incl. each delivery fee (0/2000/3500/5000)
- [ ] Checkout validation: bad phone rejected; delivery without address rejected
- [ ] Checkout with DB: order saved as pending_verification (bank) — NOT paid
- [ ] Admin: non-admin gets 403 from admin APIs; admin verifies payment → paid; audit row written
- [ ] Tracking: correct code+phone works; wrong phone reveals nothing
- [ ] Auth: register/login/logout; wrong password generic error; session cookie httpOnly
- [ ] Upload: non-image/oversize/fake-extension rejected; valid JPG/PNG/WebP accepted (admin only)
- [ ] Webhook: bad signature 401; unconfigured gateway 501; valid signed event recorded once (idempotent)
- [ ] WhatsApp links open +234 816 827 1590 with prefilled text; tel: link dials
- [ ] Policies page: no-refund, grades, delivery, hours (Mon–Sat 6–6, Sun closed) correct
- [ ] No fake reviews/ratings/discounts/stock anywhere; prices say market-guide
- [ ] Security headers present (curl -I); rate limit trips after repeated login attempts
- [ ] Restore-from-backup drill on a scratch database

## E2E run 2027-01-01 (local PostgreSQL 19)
37/37 PASS — auth, RBAC 401/403, product/category CRUD + grades + stock,
upload validation, business settings, checkout pending_verification +
server repricing + settings delivery fee + stock decrement + out-of-stock 409,
admin paid/dispatched, phone-gated tracking, webhook 501, homepage.
Persistence after app restart ✅. Backup→fresh-DB restore ✅ (order verified).
Full detail: docs/FINAL_REPORT.md.
