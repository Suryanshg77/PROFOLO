# PROFOLO

Business Profitability & Pricing Intelligence Platform built with Next.js, TypeScript, Tailwind CSS, and Recharts. Diagnoses revenue-profit divergence across a 10-product D2C portfolio (NOVA LIVING synthetic demonstration dataset) using deterministic unit economics, additive margin-walk variance bridges, elasticity-based pricing simulations, discount intelligence, marketing efficiency, and printable management reports.

## Modules

- **Executive Overview**: Portfolio revenue, gross margin, contribution profit, marketing efficiency, and divergence alerts.
- **Product Profitability**: 10 editable SKUs with unit-to-contribution derivation and 3-month trajectory charts.
- **Revenue & Margin Analysis**: Filterable P&L stack, revenue-vs-contribution scatter plot, and category breakdown.
- **Margin Walk**: Exact 8-driver additive variance bridge (`Volume`, `Product Mix`, `List Price`, `Discounts`, `Unit COGS`, `Fulfilment`, `Payment Fees`, `Marketing`).
- **Pricing Simulator & Discount Intelligence**: Elasticity-driven price testing and counterfactual discount pullback analysis.
- **Marketing Efficiency & Scenario Analysis**: Campaign CAC/ROAS vs. post-marketing contribution alongside Conservative, Base, and Optimistic scenario modelling.
- **Recommendations, Reports & Data Management**: Deterministic action plan, 6 printable PDF/JSON report views, and validated CSV/XLSX imports.

## Local Setup

```bash
npm install
npm test
npm run build
npm run dev
```

Open http://localhost:3000 in your browser.