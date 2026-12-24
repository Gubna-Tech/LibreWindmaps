# LibreWindmaps user guide

## Live wind

The Live Map button returns to the latest available non-future snapshot. The map uses the latest model run that covers the current UTC hour, not a real-time weather-station observation. The server clock determines the current UTC hour, and a new hour triggers a check even if the automatic interval has not elapsed. If the current hour is unavailable, the app follows the newest readable non-future rolling snapshot and marks it delayed. It retries sooner when data is unavailable. The footer shows the actual model-valid time and zone, model run and lead, age, and last attempted check. The header clock shows current time. A model valid hour remains constant between model hours; it is never replaced with the wall clock. Reviewing a selected historical or forecast hour pauses live following. Return to live or Live Map resumes it. Refresh requests an immediate server check; the automatic interval is ten minutes by default.

Use the mode buttons to change the visualization:

| View | Meaning |
| --- | --- |
| Flow | Animated particles follow sustained wind; color and motion indicate speed. The flow palette is configurable in Settings. |
| Classic B&W | White moving trails on a near-black map; brighter trails indicate faster winds. The app theme remains unchanged. Inspired by [Wind Map](http://hint.fm/wind/).  |
| Speed | Colored sustained wind field, with particle direction. |
| Gusts | Static violet-to-amber field showing gust speed. |
| Arrows | Arrow points in the direction of travel. |
| Barbs | Standard meteorological staff points toward the wind source. Short feather = 5 knots, long feather = 10 knots, pennant = 50 knots. |
| Streamlines | Static lines follow the shape of the sustained wind field. |
| Gust spread | Nonnegative difference between modeled peak gust speed and sustained wind speed. Missing gust values stay unavailable. |

Scroll or pinch to zoom up to 32×, drag to pan when zoomed, and select Fit USA to return to the centered national view. The zoom readout and buttons indicate the current zoom. Opening a workspace preserves the geographic view; the map resizes to the remaining space instead of sitting beneath a side pane. The Home button centers your saved home region. The more detailed cartographic boundaries improve navigation at higher zoom; the underlying wind grid is still 0.1 degree, so extra zoom does not add measured or model resolution. Click a land point to inspect its wind and gust conditions in a separate context pane. The compass arrow shows where the air is moving; the wind direction label describes where it comes from. The footer shows valid time, maximum and area-weighted average sustained speed for land grid points inside the current viewport, source and data freshness. Values recalculate on zoom, pan, pane resize and hour change. The footer reports the count of valid grid points; ocean and unavailable points are excluded. Fit USA restores the national summaries. "Top" and "average" are summaries of the model grid, not weather-station records.

### City labels

Use **Cities: Auto** in the toolbar for progressive geographic detail. At national scale the largest and well-known cities are prioritized. Zooming progressively lowers the population threshold to show regional cities, suburbs and smaller towns. The label placement engine limits density, checks labels and markers for overlaps, and avoids clipping labels against the viewport edges. The index includes 34,623 Census places and selected town subdivisions. Population ordering uses Vintage 2025 Census population estimates for incorporated communities and 2024 ACS five-year total population where needed. A small number of places without a population estimate appear only at high zoom. Labels are representative locations, not precise address or municipal boundaries.

Choose Sparse for fewer labels, Detailed for more, or Off to hide city labels without hiding saved locations. The same preference is available in Settings → Appearance. Home has a customizable marker (a house by default); saved locations are drawn ahead of city labels. Click a visible label or marker to inspect that location's modeled wind, or click another point on the land. City wind speeds can be enabled separately. Preferences are saved locally.

The optional Hours timeline shows available model snapshots. Bar height represents national average sustained wind, not gust speed. Select a bar, choose an exact available time from the hour menu or step between hours; Play animates the sequence. The selected time is highlighted. Future hours are forecasts. Latest restores live tracking. The timeline is hidden at application startup.

## Historical data

The NOAA public HRRR archive provides historical datasets from July 30, 2014, where available.

1. Open Explore → History.
2. Use Today or Yesterday, choose a date (UTC), or browse the calendar by month and year. Each day displays its stored-hour count out of 24. Unavailable dates can still be requested within the NOAA archive period.
3. Choose the desired UTC hour. Stored hours are marked in the list.
4. Select View stored hour or Fetch historical hour.
5. Wait for the archive request to complete. The app fetches the wind-component and available gust records using HTTP byte ranges, not the entire model file.

Choose Fetch missing hours for this day to queue up to 24 missing hours sequentially. Stored hours are skipped, and new snapshots become available while downloading. Cancel after current hour stops the remaining queue. Historical requests are added to the archive cache. The archive can contain missing hours, and older model revisions may differ in resolution, fields or encoding. If a requested hour cannot be retrieved or decoded, the app reports the error and does not invent its values. Downloaded historical data is model analysis, not direct observed or reconstructed historical weather.

The rolling live cache retains 720 hours (30 days) by default. Data actually retained depends on how long the application has been running and available disk space. Explicit archive downloads are stored independently under the data directory's `archive/` subdirectory; they are not automatically deleted by rolling retention. To reclaim space, stop the app and delete only the archive snapshots you no longer need. The date browser includes both rolling and archived snapshots, while Live Map only follows the rolling live cache.

## Places

Choose Places or Find place on the map toolbar. The app includes 31,540 places, 35,407 county subdivisions and 33,300 ZIP Code Tabulation Areas from the 2025 Census Gazetteer. Search a town with state abbreviation or name, a five-digit ZIP or ZIP+4 (the first five digits are used), or part of a name. ZIP areas and city results use representative points, not street addresses; not every postal ZIP maps to a Census area.

Enter a ZIP, city, or full street address into one search field. Search a ZIP or city locally; for a full street address, press Search to use the US Census geocoder. Results use approximate coordinates. Choose a match to preview it and see the confirmation form. Select Save home or Save place; optionally expand Customize map label and marker or Location coordinates. Use my location requests browser permission; geolocation may be unavailable on insecure LAN HTTP connections. Alternatively pick on the map or enter coordinates. Choose Set home directly from the live map or use Settings → Home & places; both offer the same search and confirmation controls.

Select Home beside a saved place to designate it, and use Edit or Remove to manage saved locations. Home appears in My Wind, place selectors and the Home map shortcut. The supported geographic area remains the contiguous US model domain. Place names and preferences stay in browser storage for the current origin; the model cache is stored on disk.

## My Wind

My Wind displays sustained wind, direction of origin and peak gust for the selected map hour at your home and saved locations. It ranks the built-in city directory by sustained speed, peak gust or calmest sustained wind. Select a city to inspect it. Rankings are only among the listed cities, not the complete model grid.

The Home forecast lists up to six available future hours from the rolling model cache. Select an hour to show it on the map. Load requests the model forecast when future data is unavailable. Use Return to live to return to the most recent non-future hour.

## Compare

Choose up to three built-in or saved places. Select a UTC day or the latest rolling 48-hour model window, then Compare. Use the Measure menu to switch between sustained and gust speed. The current-conditions cards correspond to the map's displayed hour, while the chart shows the chosen comparison range. Hover over the chart to inspect values and select an available hour to display it on the map. Dashed segments mark future valid times; an unavailable hour or absent gust field is a gap, never a zero. Average and peak summaries use only available values in the selected range.

Export hourly CSV returns valid time in UTC, place name, coordinates, wind and gust in the selected units, direction of origin, future-valid-time indicator and model forecast lead in hours. Missing values are blank. Use History to retrieve missing archive hours; comparison uses the local cache and does not automatically download old data.

## Wind climate

Open Explore → Climate & wind rose, select a built-in or saved location, choose a UTC date range, and group by month, season, or year. The server processes only stored snapshots, not unavailable NOAA archive hours. The analysis runs in the background; other workspaces remain available, and Cancel stops after the current sample. The derived point cache speeds up repeated analysis at a location without replacing the original wind grids.

- **Month:** chronological year/month periods.
- **Season:** DJF (winter, identified by the year containing January and February), MAM, JJA, and SON.
- **Year:** chronological calendar years.

Coverage is valid point wind samples divided by all requested past UTC hours, including the selected current hour if applicable. Stored-hour counts can be greater than valid-hour counts because snapshots may be unreadable or contain missing grid values. Gust sample counts are independent. The mean and maximum represent the samples that are actually available; a sparse sample may not represent the full period. These are local HRRR model summaries, not long-term official climate normals or station observations. Future valid times are excluded. Export statistics CSV includes counts, coverage, wind and gust summaries in selected units.

The wind rose consists of 16 compass sectors showing wind direction **from** the source. Segments represent sustained speed bands of 0.5–2, 2–5, 5–10, 10–15, and 15+ m/s (display labels converted to selected units). Segment radial length represents frequency as a percentage of all valid samples. Calm hours below 0.5 m/s are counted separately. Export wind rose CSV returns counts in the fixed SI bands.

Use Compare dates within Climate to compare the same selected location for two UTC days at identical hour positions. Select wind or gust. The difference is date B minus date A; the mean difference uses only matched hours with values in both dates. View opens a stored hour on the map; Get hour opens History to request an unavailable past snapshot.

## Activity planner

Planner opens with your saved home (if available) or a selectable city. Choose a location and an activity, set the minimum number of matching hourly estimates, and select **Find wind windows**. The next matching window appears first, with peak sustained wind and gust, followed by other matching windows and an hourly forecast table explaining each match or rejection. **View on map** opens the selected forecast time centered on your planned location. Choose a cycling/running/outdoor preset or editable custom wind limits. Presets are convenience filters and are not evidence-based safety limits. The planner uses only locally available future-valid-time HRRR estimates. Select **Get forecast** if the cache is empty, or enable automatic forecast collection in Settings.

Choose maximum sustained speed, peak gust and the desired number of consecutive matching hourly timestamps. Your planner settings are retained in the local browser. Open **Optional: travel direction and headwind** to select a compass direction or enter an exact angle. If a travel heading is entered (0° north, 90° east, 180° south, 270° west), the planner calculates heading-relative headwind/tailwind and absolute crosswind components from the model wind vector. Optional component limits filter the matches. The values are for the entered heading and selected model location, not a full cycling route. A missing gust or sustained value cannot match. Matching sequences are not guarantees about conditions between model hours. The planner does not consider other weather or activity hazards and must not be treated as safety advice.

## Display and LibreDisplay

Open **Display** to create a regional live map or location dashboard.

1. Pan and zoom the Live Map to the desired region, then select **Display area**. Alternatively, open Display, choose a city or saved place, and adjust the center coordinates and zoom. Choose Entire contiguous USA to restore national coverage.
2. Choose the visualization, theme, city labels, rendering quality and animation. Optionally show a marker for the selected location and hide the legend. Match the preview's block shape to your intended display; the map adapts its extent to the window's aspect ratio.
3. If the display is on a different device, enter the Windmaps computer's LAN URL, such as `http://192.168.1.10:8766`. Start the server with `python3 LibreWindmaps.py --host 0.0.0.0 --no-browser`.
4. On the Windmaps host, enter LibreDisplay's exact web origin (scheme, host and port, e.g. `http://192.168.1.20:8080`) under **Trusted display access**, one origin per line. Save. Only the dedicated presentation routes permit these origins to embed them. Remove an origin to revoke permission on subsequent loads. This is not authentication; use a trusted LAN and matching HTTP/HTTPS schemes.
5. Copy the generated URL. Use it in a standalone display browser or a compatible LibreDisplay web block. The native LibreDisplay integration is a separate update.

Dedicated URLs:

```text
http://127.0.0.1:8766/display/map?lat=40.1&lon=-86.2&zoom=8&mode=flow&theme=graphite&quality=economy
http://127.0.0.1:8766/display/dashboard?lat=41.88&lon=-87.63&label=Chicago&theme=ocean&units=mph
```

The regional map follows the latest available model hour with its source and freshness, and recalculates statistics for its visible land. The dashboard shows the selected location's conditions, forecasts and national summaries. Dedicated views do not expose saved browser places unless a marker is explicitly included in the URL. They do not overwrite the browser's regular preferences or offer the navigation and editing controls. The original `/?display=map` and `/?display=dashboard` links remain available.

### Integration API (v1)

| Read-only endpoint | Purpose |
| --- | --- |
| `GET /api/v1/display/status` | Application and API versions, server time, current snapshot valid/run time, model lead hour, age, freshness state, supported map modes, geographic bounds and dedicated view paths. |
| `GET /api/v1/display/wind?lat=40.1&lon=-86.2` | Status plus the requested coordinates, current wind estimate and up to 18 available future snapshots. Wind and gust use m/s; direction is degrees clockwise from north, indicating where the wind comes from. |

Status states: `current` (latest model valid hour), `delayed` (a recent older hour), `stale` (older than two hours), and `unavailable` (no readable current snapshot). Missing measurements are null, not zero; a missing current point is null and no available forecast yields an empty array. Timestamps are ISO 8601 in UTC. Invalid coordinates return HTTP 400. Use the API from LibreDisplay's backend rather than cross-origin browser fetches; CORS is not enabled. Dedicated map links load directly in a permitted iframe. Poll status and point data at sensible intervals (e.g. 60 seconds); wind model snapshots are hourly, not real-time sensor readings.

The map URL accepts `lat`, `lon`, `zoom` (1–32), `mode`, `theme`, `units`, `timezone`, `cityDetail`, `quality` (economy/auto/quality), `motion` (0/1) and `legend` (0/1). A regional view requires valid center coordinates and zoom greater than 1. If an optional marker is enabled, the URL also contains its name, coordinates, icon and color. Do not share private coordinates outside your trusted network.

## Settings

- **Appearance:** choose from ten named themes, including light, dark and high-contrast options. Customize flow colors, the sustained-speed palette, speed units, local/UTC display time, particle density, speed, trail length, animation, city detail, city names or winds, and saved-place visibility. Restore display defaults does not remove saved places.
- **Home & places:** search, save or edit home without leaving Settings; manage personal places and marker preferences.
- **Data:** see cache counts and data status, request the short-term forecast, export/import a browser preference backup, reset the view, save a PNG, use fullscreen or hide controls. Import replaces saved locations and display preferences only after confirmation; it does not change your on-disk weather cache.
- **Collection:** choose rolling retention in days, recent backfill hours, automatic live refresh, automatic future forecast loading and forecast length. Preserve expired rolling data to move it into the separate archive; otherwise rolling retention deletes expired files when the next rolling hour is stored or when manually applied. A daily UTC historical schedule processes a selected past date range in order with a configurable budget of 1–168 hours per day. Enable it, save, and optionally Run today's batch now. Existing rolling hours are copied to archive, existing valid archive hours are reused, and missing hours are requested from NOAA. The cursor and daily budget persist in `collection.json` in the data directory, including across restarts; successful and failed hours advance the cursor. Restart range to revisit failed hours. Turning the schedule off pauses future work; an active download can finish. The History cancel control pauses an active scheduled range. The server must be running; a missed day is not automatically replayed as an extra daily batch. Automatic extra forecasts and the historical schedule are off by default.
- **Storage:** show rolling/archive counts, size, coverage bounds, and free disk space. Apply retention manually, clear the derived point-analysis SQLite cache without touching raw snapshots, or preview and explicitly confirm deletion of archive copies in a selected range. A preview is invalidated if the selection changes before deletion. Archive removal cannot be undone without a backup or re-download. Server-wide settings and destructive changes are accepted only from the host computer (loopback).
- **Updates:** use automatic checks (at launch and every six hours while the page is open) or manually check GitHub. A header notice shows when a newer stable release is available.
- **About:** version, Libre family projects, NOAA, map and inspiration credits.

## Installation and updates

The application root contains `LibreWindmaps.py`, `VERSION`, `README.md`, and `LICENSE`. Keep the `librewindmaps/`, `resources/geography/`, `web/`, `scripts/`, and `docs/` subfolders intact. Launch or manage the app using the root Python entry point. The `VERSION` file is the source of the version exposed by the CLI, header, About and update checker.

Open the GitHub release from Settings when an update is announced. If an exact release ZIP asset named `LibreWindmaps-vX.Y.Z.zip` is published, Settings also offers its direct download link. Stop the running instance before updating. Use the included manager to apply a downloaded, trusted LibreWindmaps ZIP locally. It validates the package filenames and version, backs up the prior application files, and attempts to restore them if replacement fails. It does not execute downloaded packages or alter the weather data directory. Only install ZIPs you trust from the project. The manager supports the current package layout; future releases with different files may require a newer manager or manual installation.

Windows: double-click `scripts/windows/Start-LibreWindmaps.cmd` for the windowless launch (when Python’s windowless executable is installed). If startup fails, check `~/.librewindmaps/launcher.log`. To run in an existing terminal, use `python LibreWindmaps.py`; Close stops the server and returns control to your terminal without closing an unrelated shell. On Linux/macOS, run `python3 LibreWindmaps.py` or `sh scripts/unix/start.sh`. Add `--manage` to open maintenance, or use the matching platform manager script in `scripts/`. Python 3.9+ must already be installed. No third-party Python packages are required.

Examples from the extracted application folder:

```sh
python3 LibreWindmaps.py --manage status
python3 LibreWindmaps.py --manage install /path/to/new/LibreWindmaps
python3 LibreWindmaps.py --manage upgrade /path/to/downloaded/LibreWindmaps-v1.0.0.zip
python3 LibreWindmaps.py --manage rollback BACKUP_ID
```

### Upgrading from the older flat project layout

Stop the running server. Extract this new ZIP into a separate temporary folder, then run the new launcher with the manager and the path of the existing installation:

```sh
python3 /path/to/new/LibreWindmaps.py --manage --target /path/to/existing/LibreWindmaps upgrade /path/to/LibreWindmaps-v1.0.0.zip
```

On Windows use `python` (or `py -3`) and quote paths containing spaces. The new manager backs up the known application files, migrates to the organized layout, removes obsolete managed files, and keeps weather snapshots and other unmanaged files. It can also restore a backup from the older layout. The previous flat-layout manager cannot recognize the new package structure; use the newly extracted manager for this migration.

Use `--target /path/to/installation` before the command to manage a different installation and `--port` if it uses a nondefault port. The manager checks the specified local port before upgrading or rolling back, so stop the server first. Application backup identifiers are shown by status. Manage local model data through Settings → Storage; use a separate filesystem backup for the data directory. Automatic update checking announces GitHub releases but does not automatically execute upgrades.

## Command line

| Option | Default | Description |
| --- | --- | --- |
| `--port` | 8766 | Local web server port |
| `--host` | 127.0.0.1 | Bind address; use 0.0.0.0 on a trusted LAN |
| `--data` | ~/.librewindmaps | Local weather cache folder |
| `--keep` | 720 | Initial rolling cache retention in hours; 8760 is approximately one year |
| `--backfill` | 12 | Recent hours to fill automatically; 0 disables |
| `--forecast` | 12 | Number of forecast hours requested; availability depends on run |
| `--every` | 10 | Minutes between updates; minimum 5 |
| `--no-browser` | off | Run without opening a browser |
| `--version` | — | Print application version |

Example: `python3 LibreWindmaps.py --keep 8760 --no-browser`. Once collection settings are saved, the persisted settings take precedence over the initial CLI defaults for retention, backfill and forecast length.

To display the application on a trusted LAN, bind to 0.0.0.0 and use the host computer's IP address and port. There is no authentication or HTTPS built in; do not expose the HTTP server to the public internet. LAN requests must use the server IP address or localhost. The Close button is restricted to loopback clients on the host computer.

For a wall display, open `http://127.0.0.1:8766/?clean&mode=speed` or choose another mode via `mode=flow`, `classic`, `gust`, `arrows`, `barbs`, `lines`, or `spread`. Escape restores controls. F toggles fullscreen; H toggles clean view; 0 fits the map; + and − zoom; 1–8 switch modes. When Hours is open, arrow keys step through available hours. Space opens and plays the timeline.

## Privacy and limitations

NOAA NOMADS and the public AWS HRRR archive receive requests for model data. GitHub receives release-check requests only when enabled or manually requested. Town, ZIP and map label searches use the bundled local indexes; zooming does not send your location to an external map service. Device geolocation is handled by your browser on request; address lookup explicitly sends the typed address to the US Census geocoder when selected. Saved place coordinates are processed locally by the application; the model downloads do not require sending a user's home location to an external service. There is no telemetry, account or subscription. Climate-analysis point coordinates and derived values remain on the device in a local SQLite cache. LAN clients on a trusted network can view the available application data, including analysis results. Collection and archive management changes are host-only. Estimates are not intended for safety-critical decisions.

The native HRRR grid is resampled to a 0.1-degree latitude/longitude display grid and transformed to true east/north wind vectors as appropriate. Missing grid values are not assigned zero speed. Gust fields may be unavailable in some hours. The native model evolves over time, and historical comparisons should account for those changes.

### Home, markers and smooth map movement

Choose **Set home** directly on the Live Map, or use **Settings → Home & places**. Enter a ZIP code, city, or complete US street address in the same search field. ZIP and city searches run locally; selecting Search for a street address asks the US Census geocoder. Select a result and press Save home. To enter coordinates, pick a map point, change the name, or customize the marker, use the options on the same screen. When changing a home, choose whether to keep the former location as a saved place. Select a marker (house, pin, cross, star, circle, diamond, flag, heart, triangle, square or tree); Automatic uses a house at home and a pin for other places. In **Customize map label and marker**, choose a color swatch or any custom color, with a live marker preview. Theme default follows the map appearance; explicit colors remain personal to each saved place. To change an existing marker, select Edit in Places or Edit saved place in its map inspector. The saved marker replaces the temporary selection ring. The live map shows home whenever it is in view, even when other saved places are hidden. Select the Home button or the home conditions in the map footer to go directly to it. Edit other personal places in Places. Existing saved coordinates and preference backups are compatible.

In **Settings → Appearance → Map performance**, Automatic balances animation density and rendering cost, Economy reduces CPU and canvas resolution, and Quality increases visual detail. During zoom and pan, the existing map moves immediately; detailed wind and labels refresh when the gesture settles. **Calm close-up flow** is enabled by default: particle density, screen-motion pace, opacity and trail length are reduced progressively as you zoom in. Turn the option off for a more consistent animation density and trail length across zoom levels. City labels use more breathing room in Auto while Detailed still shows additional towns. Visible-area statistics are always calculated from the underlying model grid, independent of animation quality.

The model valid hour is the actual hour represented by the NOAA HRRR data. This application uses hourly snapshots; the time normally ends in :00. The current clock and last data check are separate from the model valid hour. Forecasts and archived hours retain their actual valid times.


### Appearance

Graphite is the default for new installations and Restore display defaults. Existing selected themes are preserved. Choose one of ten named themes in **Settings → Appearance**: Atlas, Deep Ocean, Daybreak, Evergreen, High contrast, Midnight, Ember, Glacier, Sandstone and Graphite. The live status is centered in the header, with the current clock and refresh action grouped separately. The map footer contains the displayed model hour and area statistics; a separate source strip identifies the NOAA HRRR run, freshness, and boundary attribution.
