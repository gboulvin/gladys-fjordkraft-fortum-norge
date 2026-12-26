# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.2] - 2026-12-26

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- Memory growth: date formatters are now built once and reused instead of at every call.

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-17

### Added

- First version of the Fjordkraft / Fortum Norge integration, created from the Gladys JavaScript template.
- "Spot + margin" contract device (Norway, cloud): price now, spot price, next price and today's average in NOK/kWh, from the free hvakosterstrommen.no service, with the user's margin and VAT.
- Scene triggers `price_level_changed` and `tomorrow_prices_published`, scene action `refresh_prices`, dashboard widget `spot_prices`, "Test the price service" button.
- Manifest texts and documentation in English, French, German and Spanish; new cover image.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1).

### Removed

- The template demo devices, scene trigger/action, widget and the Open-Meteo example.

[Unreleased]: https://github.com/gboulvin/gladys-fjordkraft-fortum-norge/compare/v1.1.2...HEAD
[1.1.2]: https://github.com/gboulvin/gladys-fjordkraft-fortum-norge/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/gboulvin/gladys-fjordkraft-fortum-norge/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-fjordkraft-fortum-norge/releases/tag/v1.1.0
