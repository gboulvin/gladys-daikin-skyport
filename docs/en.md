# Daikin Skyport

Daikin ONE+ (Skyport) thermostats: temperature, setpoint, mode and fan

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Daikin Skyport** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and enter the email and password of your Daikin ONE account, then save. The thermostats are reached through the Daikin cloud (Skyport has no local API), so an internet connection is required. The refresh interval defaults to 5 minutes (1 minute minimum). Use **Test the connection** to check the account.

## Usage

Open the **Discovery** tab: every thermostat of the account is listed, add the ones you want. Each thermostat exposes the indoor and outdoor temperature, the indoor humidity, the setpoint (10 to 32 °C, applied to the heat or cool setpoint matching the current mode and held over the schedule), the mode (0 off, 1 heat, 2 cool, 3 auto), the operating state (0 idle, 1 heating, 2 cooling, 3 fan) and the fan (0 auto, 1 on, 2 schedule, plus speed 0 low, 1 medium, 2 high).

## Scenes and dashboards

**Triggers**: _Thermostat mode changed_ and _Thermostat state changed_ (heating, cooling, fan, idle), with filters and variables. **Actions**: _Set the thermostat mode_, _Set the thermostat setpoint_ and _Refresh the thermostats_. **Widget**: _Thermostats_ shows the temperature, setpoint, mode and state, with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-daikin-skyport/issues).
