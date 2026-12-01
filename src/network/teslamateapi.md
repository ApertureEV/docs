# TeslaMateApi and the kill switch

> [!NOTE]
> **Coming in the next release.** Car commands are finished and in review in the main repository. Names and defaults
> may still change before release.

**Aperture cannot command your car out of the box.** The default image contains no command code at all. To send
commands you switch on four independent layers, and any one of them can stop a command.

| # | Layer | Where | Default |
|---|---|---|---|
| 1 | TeslaMateApi's own allowlist | `ENABLE_COMMANDS`, `COMMANDS_*` on `teslamateapi` | off |
| 2 | Compile-time feature | `--build-arg APERTURE_FEATURES=car-control` | not compiled in |
| 3 | Runtime kill switch | `APERTURE_CAR_CONTROL=on` on `aperture` | off |
| 4 | Aperture's allowlist | `APERTURE_CAR_COMMANDS` on `aperture` | all supported commands |

On top of that, every command needs a confirmation tap in the UI, and unlocking or opening the charge port needs two.

## 1. TeslaMateApi's own allowlist

[TeslaMateApi](https://github.com/tobiasehlert/teslamateapi) refuses commands unless you turn them on, group by
group. Enable only the groups for commands you plan to use.

| TeslaMateApi variable | Aperture commands it unlocks |
|---|---|
| `ENABLE_COMMANDS=true` | Required for any command |
| `COMMANDS_WAKE=true` | `wake_up` |
| `COMMANDS_CHARGING=true` | `charge_start`, `charge_stop`, `set_charge_limit`, `set_charging_amps`, `charge_port_door_open`, `charge_port_door_close`, `set_scheduled_departure` |
| `COMMANDS_CLIMATE=true` | `auto_conditioning_start`, `auto_conditioning_stop`, `set_temps` |
| `COMMANDS_DOORS=true` | `door_lock`, `door_unlock` |
| `COMMANDS_ALERT=true` | `honk_horn`, `flash_lights` |
| `COMMANDS_ALL=true` | Everything. Not recommended |
| `API_TOKEN=<…>` | Required. Aperture sends it as a bearer token |

> [!TIP]
> If Aperture reports `teslamateapi_unauthorized`, either the token is wrong **or** the command's group is not
> enabled in TeslaMateApi. `teslamateapi_commands_disabled` means `ENABLE_COMMANDS` is not `true`.

## 2. Build a control-capable image

The normal build has no command code:

```sh
docker build -t aperture:readonly ./aperture
```

The control-capable build adds it:

```sh
docker build --build-arg APERTURE_FEATURES=car-control -t aperture:control ./aperture
```

In compose:

```yaml
  aperture:
    build:
      context: ./aperture
      args:
        APERTURE_FEATURES: car-control
```

## 3. Flip the runtime switch

```yaml
    environment:
      - APERTURE_CAR_CONTROL=on
      - TESLAMATEAPI_URL=http://teslamateapi:8080
      - TESLAMATEAPI_TOKEN=${TESLAMATEAPI_TOKEN}
```

`APERTURE_CAR_CONTROL` accepts `on|off|true|false|1|0` and defaults to `off`. While it is off, Aperture never even
reads the `TESLAMATEAPI_*` variables, builds no client and registers no command routes (they answer 404).

If you set it to `on` in a read-only image, Aperture logs a warning and stays read-only.

## 4. Narrow Aperture's allowlist

```yaml
      - APERTURE_CAR_COMMANDS=charge_start,charge_stop,set_charge_limit,auto_conditioning_start,auto_conditioning_stop
```

Unknown names stop Aperture at startup, so typos can't silently widen anything. The UI shows only allowlisted
commands. `APERTURE_CAR_COMMAND_TIMEOUT_SECS` (default `20`, `1`–`120`) limits how long a command may take.

## Check the switch

The health endpoint says which state you are in:

```sh
docker compose exec aperture-ts wget -qO- http://127.0.0.1:8080/api/v1/health
```

| `car_control` | `car_control_reason` | Meaning |
|---|---|---|
| `"disabled"` | `"not compiled in"` | Read-only image. Nothing can turn commands on |
| `"disabled"` | `"disabled by environment"` | Control-capable image, switch off |
| `"enabled"` | `null` | Commands allowed for the allowlisted names |

The startup log has one line either way, for example
`car control: DISABLED (disabled by environment) - Aperture is read-only and cannot send any command to the car`.

## Turning it off in a hurry

Any one of these stops all commands:

```sh
# Fastest: remove the switch and restart Aperture
sed -i.bak '/APERTURE_CAR_CONTROL=on/d' docker-compose.yml && docker compose up -d aperture

# Or stop TeslaMateApi entirely
docker compose stop teslamateapi
```

Then revoke and replace `TESLAMATEAPI_TOKEN` if you suspect it leaked.

## What gets logged

Every command that passes validation is written to `aperture.command_log` with the time, user, command, parameters,
result and duration, including failures. Settings shows the latest entries. See [Car commands](../features/car-commands.md).
