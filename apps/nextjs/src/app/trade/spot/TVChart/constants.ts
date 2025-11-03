import { ResolutionString } from "public/static/charting_library/charting_library"

import { SHOTGUN_RESOLUTIONS } from "../utils"

export const RESOLUTIONS_MAP = {
  "1S": "1s",
  "5S": "5s",
  "15S": "15s",
  "1": "1m",
  "3": "3m",
  "5": "5m",
  "15": "15m",
  "30": "30m",
  "60": "1h",
  "120": "2h",
  "240": "4h",
  "480": "8h",
  "720": "12h",
  "1D": "1d",
  "3D": "3d",
  "1W": "1w",
  "1M": "1mn",
} as Record<ResolutionString, SHOTGUN_RESOLUTIONS>
