# 14 - Technical overview (English)

> English summary for operations teams, contributors and the DWWM "communicate in English" skill. French documents 00-13 hold the full detail.

## Product
**DSDO (Desktop Screen Divider Organiser)** splits each monitor into zones, snaps windows into them (hotkeys and per-application rules) and sorts desktop icons by category into zones. Multi-monitor aware. Windows first; macOS and Linux planned.

## Architecture
- `crates/dsdo-core`: platform-independent domain logic. Fractional zone geometry, layouts, presets, window rules (`*` wildcard, priority, target monitor), icon categorisation and placement planning, SQLite persistence (`sql/schema_v1.sql`, schema version tracked with `PRAGMA user_version`).
- `crates/dsdo-platform`: `Desktop` trait with a Win32 implementation (`EnumDisplayMonitors`, `EnumWindows`, `SetWindowPos` with DWM invisible-border compensation, desktop icons through the shell `SysListView32` control using cross-process memory) and an in-memory mock used for tests and demo mode.
- `app/src-tauri`: Tauri 2 desktop shell. Exposes 15 commands to the web UI and registers global shortcuts (Ctrl+Alt+1..9 snaps the foreground window to zone N, Ctrl+Alt+0 arranges all windows).
- `app/ui`: dependency-free HTML/CSS/JS UI. `api.js` switches between Tauri IPC and a simulated backend, so the same UI doubles as the clickable prototype.

## Build and test
```bash
cargo test --workspace                 # 33 Rust tests
python tests/e2e/ui_smoke.py <chrome>  # end-to-end UI scenario (Playwright)
cd app && npx @tauri-apps/cli@2 build  # Windows installers (MSI + NSIS)
```
CI (GitHub Actions): format, clippy and tests on Linux and Windows, UI end-to-end test, SQL scripts on SQLite and PostgreSQL 16 (including backup/restore), `cargo audit`, web Hub (unit tests, full API scenario on PostgreSQL 16, browser test), Hub Docker image, Windows installers as artifacts.

## Security highlights
Strict Content Security Policy (no inline scripts, IPC-only network access), no HTML injection of data, minimal Tauri capabilities, parameterised SQL and database constraints as a second safety net, `unsafe` Rust confined to the Win32 module with RAII cleanup, dependency audit on every push (one real advisory, RUSTSEC-2026-0459, caught and fixed on 2026-12-14).

## Deployment
Per-user data lives in `%APPDATA%\fr.j3ds.dsdo\dsdo.sqlite`. Release procedure, schema migrations and rollback are described in `11-installation-deploiement.md`. Users must turn off "Auto arrange icons" and "Align icons to grid" on the desktop for icon placement to persist.

## Status (2026-12-14)
Core, Win32 layer, app and UI implemented; Windows code compiles and passes clippy and tests on the Windows CI runner. **Not yet validated on a physical Windows machine** (manual acceptance test R1-R12 pending). The web "Hub" (`hub/`: Rust axum REST API + vanilla JS site on PostgreSQL 16; accounts with Argon2id and rate limiting, licences and seat activation, profile sync with optimistic locking via ETag/If-Match, GDPR export and erasure) is implemented and tested in CI but **not deployed**; e-mail verification, refresh tokens and payment are still to do. API contract: `hub/openapi.yaml`. PostgreSQL is a provisional choice pending product-owner approval.
