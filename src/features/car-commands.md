# Car commands

> [!NOTE]
> **Coming in the next release.** Car commands are finished and in review in the main repository. Names and
> defaults may still change before release.

Aperture is **read-only by default**. With car commands turned on, you can start and stop charging, set the charge
limit, warm up the cabin, lock the doors and more, through [TeslaMateApi](https://github.com/tobiasehlert/teslamateapi).

Turning commands on takes four deliberate steps. They are explained in
[TeslaMateApi and the kill switch](../network/teslamateapi.md).

## Supported commands

| Group | Commands | Parameters |
|---|---|---|
| Wake | `wake_up` | |
| Charging | `charge_start`, `charge_stop` | |
| | `set_charge_limit` | `percent` 50–100 |
| | `set_charging_amps` | `charging_amps` 1–48 |
| | `charge_port_door_open`, `charge_port_door_close` | |
| | `set_scheduled_departure` | time, preconditioning, off-peak charging |
| Climate | `auto_conditioning_start`, `auto_conditioning_stop` | |
| | `set_temps` | `driver_temp` 15–28 °C, optional `passenger_temp` |
| Doors | `door_lock`, `door_unlock` | |
| Alerts | `honk_horn`, `flash_lights` | |

## Using them

When car control is enabled, the dashboard gets a **Controls** tile with the commands you allowed. It shows nothing
at all when car control is off.

1. Tap a command.
2. A confirmation sheet shows exactly what will be sent. Confirm it.
3. **Unlock** and **open charge port** ask a second time.
4. The result appears in a moment: done, or the reason the car refused (for example, it is asleep).

### With Time to go

In the [departure planner](dashboard.md#the-departure-planner) you can tick **Precondition before departure** and
**Start charging so it's ready**. Saving the plan doesn't send anything. Aperture then asks you to confirm sending
`set_scheduled_departure` to the car.

## Safety rules

Every command passes these checks, in order:

1. The CSRF header is present.
2. The command exists, and is on your allowlist.
3. The request says `confirm: true`.
4. Parameters are in range. Unknown parameters are rejected.
5. The car exists.
6. No more than one command per car every 3 seconds.
7. An audit row is written **before** the command is sent, then updated with the result.

## The audit log

**Settings → Car control** shows the latest commands: time, user, command, parameters, result and how long it took.
Failed attempts are logged too. The log lives in `aperture.command_log` (or in memory, last 500, if the database is
not writable).

## Ion and commands

[Ion](ion.md) can only **propose** a command. It is sent only when you press **Apply** and confirm, and Ion's command
tools don't exist at all while car control is off.

## Errors

| Code | Meaning |
|---|---|
| `command_not_allowed` | Not on `APERTURE_CAR_COMMANDS` |
| `confirmation_required` | The request lacked `confirm: true` |
| `rate_limited` | Wait 3 seconds |
| `teslamateapi_unauthorized` | Wrong `TESLAMATEAPI_TOKEN`, or the command's group isn't enabled in TeslaMateApi |
| `teslamateapi_commands_disabled` | Set `ENABLE_COMMANDS=true` on TeslaMateApi |
| `teslamateapi_timeout` | The car or Tesla didn't answer in time (`APERTURE_CAR_COMMAND_TIMEOUT_SECS`) |
