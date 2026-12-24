<div align="center">

<img src="web/images/logo.png" alt="LibreWindmaps" width="150">

# LibreWindmaps v1.0.0

**Free, open-source wind maps for the contiguous United States.**

<table>
  <tr>
    <td align="center"><strong>Python only</strong></td>
    <td align="center"><strong>Local storage</strong></td>
    <td align="center"><strong>No account required</strong></td>
    <td align="center"><strong>MIT licensed</strong></td>
  </tr>
</table>

</div>

<p align="center">
  <a href="#get-started">Get started</a> ·
  <a href="#explore-the-wind">Explore the wind</a> ·
  <a href="#settings">Settings</a> ·
  <a href="#privacy">Privacy</a> ·
  <a href="docs/USER_GUIDE.md">User guide</a>
</p>

---

LibreWindmaps runs a small Python server on your computer and opens a wind map in your browser. Watch air move across the country, check the forecast at home, or compare the wind on two days you rode the same route.

Part of the Gubna-Tech Libre family alongside [LibreHeatmaps](https://github.com/Gubna-Tech/LibreHeatmaps) and [LibreDisplay](https://github.com/Gubna-Tech/LibreDisplay).

## Get started

1. Install [Python 3.9 or newer](https://www.python.org/downloads/). No additional Python packages or API keys are required.
2. Download the application ZIP from [Releases](https://github.com/Gubna-Tech/LibreWindmaps/releases/latest) and extract the entire folder.
3. **Windows** users can double-click `scripts/windows/Start-LibreWindmaps.cmd`. On **macOS or Linux**, open a terminal in the extracted folder and run `python3 LibreWindmaps.py`.
4. Open [LibreWindmaps](http://127.0.0.1:8766/) if the browser does not open automatically. Leave the server running while the first NOAA download finishes.

Select **Set home** on the map and enter a ZIP code, city or full US street address. You can also pick a point on the map. Choose **Save home** to see its wind and gust estimates in the footer.

**Model valid hour** tells you when the displayed estimate applies. NOAA snapshots are hourly, so the minutes usually read `:00`. The current clock and last check are separate. If data is delayed, the map shows the latest readable hour and its age.

## Explore the wind

| Workspace | What you can do |
| --- | --- |
| Live Map | Switch between Flow, Classic B&W, Speed, Gusts, Arrows, Barbs, Streamlines and Gust spread. Click a point for wind direction and an hourly chart. |
| My Wind | Check Home, saved places, upcoming forecast hours and city rankings. |
| Explore | Request historical hours or days, compare three locations or two dates, and export CSV files. Review monthly, seasonal and annual summaries and wind roses. |
| Planner | Choose an activity and personal wind limits. Select **Get forecast** if no future hours are available, then open a matching hour on the map. |
| Places | Save up to 100 locations. Choose an icon, label and color for each. |
| Display | Create a compact, regional live map or location dashboard. Preview the layout and copy a dedicated display URL. |

Zoom up to 32× to reveal smaller towns. The footer recalculates statistics for visible land. Select **Hours** to review or play stored hours, **Return to live** to resume updates, or **Fit USA** to reset the view.

Historical data can be requested from the NOAA archive even if LibreWindmaps was not running at the time. Availability varies. Climate summaries use stored hours and show coverage so you can judge gaps. Archive days use UTC.

## Regional displays

Zoom and pan the Live Map to your preferred area, then click **Display area**. In Display, fine-tune the center and zoom, select a block shape, theme, visualization and label detail, and preview the result. The dedicated URL automatically follows the latest available wind snapshot, with no navigation controls or timeline. Low-power rendering is the default for display maps.

For a separate LibreDisplay device, start Windmaps on your trusted LAN, enter the Windmaps server address, and add the exact LibreDisplay origin under **Trusted display access**. The dedicated display routes and versioned read-only API are ready for a LibreDisplay integration; a native LibreDisplay block requires a separate LibreDisplay update. See the [display setup and API guide](docs/USER_GUIDE.md#display-and-libredisplay).

## Settings

- **Appearance** includes ten themes, wind palettes, units, time zone, label density and animation controls. Graphite and calm close-up flow are the defaults.
- **Collection and storage** control automatic refresh, forecasts, rolling retention and scheduled archive downloads. The server must be running for scheduled work. Check disk usage before collecting long periods.
- **Updates** checks GitHub for new releases. To update, stop the server with **Close**, then run `python3 LibreWindmaps.py --manage` or open `scripts/windows/Manage-LibreWindmaps.cmd`. Choose the downloaded release asset named `LibreWindmaps-vX.Y.Z.zip`. The manager backs up the application before applying the ZIP. Back up weather data and browser preferences separately.

See the [user guide](docs/USER_GUIDE.md) for installation options, keyboard shortcuts, LAN display setup, data management and rollback.

## Privacy

The server listens on this computer by default. Weather files and collection settings are stored in `~/.librewindmaps`. Saved places and display preferences stay in the current browser profile. Export preferences before switching profiles or clearing browser storage.

City and ZIP searches use local Census files. Searching a street address sends the entered address to the US Census geocoder. Device location requires browser permission. NOAA provides weather data, and enabled update checks contact GitHub. Regional map and dashboard URLs can contain coordinates and labels.

LAN access is optional and has no sign-in. Only enable it on a trusted network. Keep the server off the public internet.

## Troubleshooting

- **No wind yet?** Check the download status under Settings and select Refresh. You can still review stored hours during a service interruption.
- **Port already in use?** Check for an existing window at the local address or start with `python3 LibreWindmaps.py --port 8767`. Changing the port creates a separate browser storage origin.
- **Stopping the app** requires **Close** on the host computer or Ctrl+C in its terminal. Closing the browser tab alone leaves the server running.

## Sources

10 m wind from NOAA's [HRRR model](https://rapidrefresh.noaa.gov/hrrr/), via [NOMADS](https://nomads.ncep.noaa.gov/gribfilter.php?ds=hrrr_2d) and the [public HRRR archive](https://registry.opendata.aws/noaa-hrrr-pds/). Model estimates are not direct weather measurements.

Inspired by [Wind Map](http://hint.fm/wind/) by Fernanda Viégas and Martin Wattenberg. Classic B&W is an independent monochrome visualization with a link to the original inspiration. State outlines from the [2025 Census cartographic boundary files](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html) at 1:500,000 scale, rendered with scale-aware detail. City and town label locations derive from 2025 Gazetteer places and selected town subdivisions; population ordering uses [2025 city and town estimates](https://www.census.gov/data/tables/time-series/demo/popest/2020s-total-cities-and-towns.html) and [2024 ACS 5-year B01003](https://www.census.gov/programs-surveys/acs/data/summary-file.html) where needed. The included place, county subdivision and ZIP-area index is derived from the public-domain [2025 Census Gazetteer](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html). Optional address search uses the [Census geocoder](https://geocoding.geo.census.gov/).

MIT licensed. Not intended for aviation, marine navigation, firefighting or other safety-critical decisions.
