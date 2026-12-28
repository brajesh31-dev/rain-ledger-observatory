# Provenance and evidence limits

## Conceptual reference

The official [2025 NASA Space Apps challenge index](https://www.spaceappschallenge.org/2025/challenges/) lists Will It Rain On My Parade?, a weather-information interface brief. This project draws only on the broad precipitation-data exploration idea. The challenge is not fulfilled or entered. No team pages were intentionally opened, no participant designs were copied, and no participant content is in the repository. The project is neither a NASA nor NOAA application and has no claimed agency partnership.

The challenge summary was available in the official index through search. The notebook deliberately excludes its personalized adverse-weather probability or planning features. It is an independent educational work using a fixed fictional time series, not a predictive tool.

## Observational context and access limitation

Two official NOAA resources were inspected for data-format context:

- [Global Historical Climatology Network Daily](https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily)
- [GHCND Documentation PDF](https://www.ncei.noaa.gov/pub/data/cdo/documentation/GHCND_documentation.pdf)

NOAA describes daily station records that integrate multiple sources. Its documentation identifies unreported observations by blank entries in a PDF example and explains measurement flags. This is conceptual background for keeping missing and zero distinct in a teaching dataset. The notebook does not implement NOAA flags, trace precipitation, report-time alignment, observation quality codes, spatial combination or GHCND ingest.

A bounded historical daily-summary request for an official station was not accessible through the permitted web-reading tool. No official bytes were downloaded and no license or redistribution suitability of particular observations was asserted. That access limitation is why the entire included catalogue is fictional. It is not a claim that NOAA data are generally unavailable.

## Generated catalogue

The two names Cinder Glass and Moss Arcade are invented labels with no coordinates, jurisdiction, station IDs or relationship to actual places. The two lists were manually authored as sixty small integer values and null markers, chosen to demonstrate measured positive, measured zero, both missing, one missing, uneven overlap, two month lengths and nonzero paired differences. January–February 2024 supplies a real leap-calendar structure only. The entries are not calibrated against, sampled from or modeled after any station records.

There are exactly 120 station-date entries including nulls. The current version contains four missing positions per station, seven distinct dates on which at least one station is absent, and 53 paired dates. The model's 1,830-window oracle uses the exact included fictional values, not independent observational evidence.

All interface copy, iconography and plate artwork are original local source. The plate is hand-authored SVG, with stylized drop shapes and registration marks; it does not depict actual gauges, weather phenomena or agency logos. No fonts, photographs, maps, acoustic media, protected recordings, graphing libraries or third-party participant material are bundled.
