# Dashboard and Time to go

The dashboard is the first thing you see: one glance tells you whether the car is ready.

## The dashboard

| Area | Shows |
|---|---|
| Status header | Car name, state (asleep, online, driving, charging), last seen |
| SoC bar | Battery level, charge limit and estimated range (rated or ideal, as set in TeslaMate) |
| Map | Where the car is, on your [offline basemap](drives-heatmap.md#offline-maps) |
| Status rows | Charging power and time left, climate and temperatures, locks, doors and windows, tyre pressures, software update |

**Live updates.** Aperture subscribes to TeslaMate's MQTT topics and streams changes to your browser over
Server-Sent Events. You see a new value within a second of TeslaMate receiving it. When MQTT has nothing yet (for
example right after a restart), the dashboard falls back to the latest values in the database.

**Several cars?** Switch between them from the header. Each car keeps its own departure plan.

## Time to go

Time to go answers two questions: *when can I leave?* and *when do I arrive?*

### When can I leave?

While charging, the card shows when the charge reaches its limit (`time_to_full_charge`) and, if a scheduled charge
is set in the car, when it will start.

### The departure planner

1. Open **Time to go** on the dashboard.
2. Set a **departure time** and the **weekdays** it repeats on. Leave the days empty for a one-off.
3. Optionally set a **target charge**. Without one, the car's charge limit is used.
4. Save.

A countdown ring shows the time until departure, and a verdict tells you whether the car will be **ready by** then.
Aperture works this out from the live state and the battery capacity:

```text
kWh needed = max(0, target − battery level) / 100 × capacity
ready at   = now + kWh needed / charger power
```

Saving a plan never sends anything to the car. With [car commands](car-commands.md) enabled, you can also ask the car
to precondition and to finish an off-peak charge by your departure time, after a confirmation.

### When do I arrive?

While the car is navigating, the card switches to the trip: destination ETA, minutes to arrival, traffic delay and
the energy left at arrival. These come from TeslaMate's `active_route` data, so they need a recent TeslaMate version.
