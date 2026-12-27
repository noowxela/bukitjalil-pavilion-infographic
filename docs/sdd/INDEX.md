# Decisions (SDD summary)

The full design records are in [archive/](archive/). They are history, not instructions. What still matters:

| SDD | Decision that still holds |
|---|---|
| [001](archive/001-large-area-scaling.md) | Log depth, non-depth-writing flat layers, buildings merged per 1 km tile, view-fitted shadows. Tile streaming is still open. |
| [002](archive/002-sports-complex-chapter.md) | **02 Sports** is a new chapter after 01 Landmarks; later chapters moved up by one (00–10). 01 stays city-wide. |
| [003](archive/003-sports-complex-facilities.md) | Venues missing from OSM get **curated pins** with a cited lat/lon and publisher, never invented massing. Car parks A–D and F show on chapter 02. |
| [004](archive/004-msn-discovery-and-squash-bbox.md) | Study square widened (`halfSizeM` 1950) so the OSM National Squash Centre outline is included. Numbered discovery pins were temporary. |
| [005](archive/005-msn-training-field-pin.md) | MSN training field shown as a curated pin, not a drawn pitch. |
| [006](archive/006-drop-discovery-unnamed-zone.md) | Discovery pins removed; east unlabelled MSN roofs excluded from the sports highlight, stadium roofs kept. |
| [007](archive/007-msn-training-track-estimate.md) | Superseded: the estimated oval was removed once the OSM fetch included the running track and pitch. |

Project rule across all of them: no invented footprints or geometry; every curated position or number has a cited source.
