# AI made quotes 10× faster. Now what?

In this fictional solar business, weekly quote capacity rises from 20 to 200. People review up to 80. Crews install up to 12 systems. You win 25% of reviewed quotes. Orders above capacity are lost.

Choose each week between doing nothing, spending $750 to lift the win rate to 35%, renting 8 extra installation slots for $1,500, or doing both for $2,250. Each upgrade lasts one week.

| Week | Requests | Contribution per install |
|---|---:|---:|
| 1 | 32 | $500 |
| 2 | 96 | $500 |
| 3 | 96 | $150 |

Expected contribution = min(crew capacity, min(requests, 80, 200) × win rate) × contribution per install − fees. Fixed costs are excluded. Fractional jobs are averages.

## Worked example

1. Conversion wins. 11.2 × $500 − $750 = $4,850.
2. Rent the crew. 20 × $500 − $1,500 = $8,500.
3. Hold. 12 × $150 = $1,800. Extra capacity would lose $300 versus holding.

At full use, the crew needs $187.50 per additional installation to break even. Try changing demand and contribution [in the simulation](/lessons/after-ai/).