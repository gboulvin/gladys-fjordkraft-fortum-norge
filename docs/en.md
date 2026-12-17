# Fjordkraft / Fortum Norge

Spot electricity prices plus your supplier margin, for Fjordkraft / Fortum Norge "spot + margin" contracts.

## Installation

Search for **Fjordkraft / Fortum Norge** in the external integrations store and click **Install**.

## Configuration

Prices come from the free [hvakosterstrommen.no](https://www.hvakosterstrommen.no/strompris-api) service (Nord Pool spot prices): no account and no password. The integration does **not** log in to your Fjordkraft account.

- **Price area** (NO1 to NO5): the area of your home.
- **Margin (øre/kWh)**: the påslag of your contract, excluding VAT.
- **VAT**: included (25 %) or excluded. Area NO4 is exempt.
- **Refresh interval**: 60 to 3600 seconds.

The **Test the price service** button checks the connection. Norway only, cloud access (internet required).

## Usage

The _Fjordkraft / Fortum Norge (spot + margin)_ device exposes the price now, the spot price now, the next price and today's average, in NOK/kWh with history. Add it to your dashboard like any device.

## Scenes and dashboards

- **Trigger** _Price level changed_: fired when the price becomes low, normal or high compared with today's average (below 80 %, above 120 %). Variables: `level`, `previous_level`, `price`, `average`, `area`.
- **Trigger** _Tomorrow's prices published_: fired once per day, around 13:00. Variables: `date`, `average`, `min`, `max`, `area`.
- **Action** _Refresh the prices_: reads the prices now; outputs `price`, `level`, `area`.
- **Widget** _Electricity price_: current price, level, today's curve and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-fjordkraft-fortum-norge/issues).
