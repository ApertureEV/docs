# Insights

> [!NOTE]
> **Coming in the next release.** Insights are finished and in review in the main repository. Names and defaults may
> still change before release.

**Insights** is one item in the navigation with five tabs: **Battery · Energy · Trips · Wrapped · Report**. Everything
is computed from TeslaMate's tables on your own server. No new internet access.

## Battery health

Shows how much capacity your battery has today compared with when it was new.

- For each finished charge that ends at 50 % or more, Aperture estimates the rated range at 100 %, then the capacity
  in kWh using TeslaMate's efficiency figure for your car.
- It takes the median per month. The **baseline** is the best month among your first three. **Health** compares the
  last three months with that baseline.
- You get a health %, degradation %, capacity and range at 100 %, and a chart of every estimate with the monthly
  median.

## Energy

**Vampire drain** finds idle periods of an hour or more between drives and charges, and shows range, SoC and kWh lost
per day, and how much of that time the car was asleep. A small fit estimates the average drain while **asleep** and
while **awake** (Sentry Mode, climate).

**Where did my kWh go** splits the energy you paid for into:

```text
charged from the wall
 ├─ charging losses
 ├─ driving
 ├─ idle while asleep
 ├─ idle while awake
 └─ other (short stops, net SoC change, rounding)
```

**CO₂ and savings** compares your car with a petrol car, using values you set in **Settings → Insights**:

| Setting | Default |
|---|---|
| Grid carbon intensity | 400 g CO₂/kWh |
| Petrol car consumption | 8 L/100 km |
| Petrol price | 1.8 per litre (your currency) |

Petrol is counted at 2.31 kg CO₂ per litre.

## Trips

A **trip** is a run of drives with gaps of less than 4 hours that includes a DC charge or covers more than 150 km.
Both thresholds are in **Settings → Insights**.

Each trip shows a combined route map with charging stops, totals for distance, energy, cost and time, and a timeline
of drives and charges.

## Wrapped

Your year in one scrolling page: distance, energy, cost, efficiency, top places, longest trip, most efficient drive,
and CO₂ and money saved.

## Report

A monthly report with a print layout. Use your browser's **Print → Save as PDF** to keep a copy.
