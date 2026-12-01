# Charging costs and geofences

## Charging

**Charging** lists every session with energy added, energy used, duration, location and cost. The statistics view
shows:

- cost per session, per location and per month, and the average cost per kWh
- AC vs DC split
- **charger efficiency**: energy added to the battery vs energy taken from the charger
- sessions over time, top locations, start/end SoC, and the power curve of each session

Set your **currency** in **Settings**. Money is shown in that currency throughout.

## Where a cost comes from

Each session shows the source of its cost:

| Source | Meaning |
|---|---|
| TeslaMate | Stored by TeslaMate (including free Supercharging) or imported |
| Geofence | The session's geofence has a price |
| Manual | You typed it in |
| DCFC | A [DCFC Tracker](dcfc.md) price you accepted, or one applied automatically |
| none | Unknown |

The calculation mirrors TeslaMate:

```text
per kWh:    session fee + price × max(energy used, energy added)
per minute: session fee + price × duration in minutes
```

**Free Supercharging** is respected: if the car has it enabled in TeslaMate and the session was at a Tesla
Supercharger, the cost is 0.

### Edit one session

Open the session and tap the cost to change or clear it. The source becomes **Manual**.

## Geofences

Geofences name places (Home, Work, a favourite charger) and set their price.

### Create or edit

1. Open **Geofences**.
2. Click the map to drop a geofence, then drag its centre to move it and its edge to resize it.
3. Give it a name and, optionally, a price: **per kWh** or **per minute**, plus a **session fee**.
4. Before saving, check the **impact preview**: how many drives and charges will be assigned to it, and how
   costs would change.
5. Save.

Aperture writes to TeslaMate's own `geofences` table, so TeslaMate uses your change for the next drive or charge, with
no restart. Drives and charges inside the new area that had no geofence are assigned to it. Rows that are no longer
inside move to the nearest other geofence that contains them, or to none, just like TeslaMate's own editor.

### Recalculate past costs

After changing a price, you can apply it to past sessions:

1. Open the geofence and choose **Recalculate costs**.
2. Pick **Only sessions without a cost** (safe) or **All sessions in this geofence**.
3. Run it as a **dry run** first. You'll see every session that would change, with old and new cost.
4. Confirm to write the changes.

### Delete

Deleting a geofence clears its references in drives and charges first, as TeslaMate does.
