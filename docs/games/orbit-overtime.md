# Orbit Overtime
An under-qualified astronaut on overtime climbs a ladder from a back garden to the space station, because someone left a light on.
Different from abyss-drop: you control the climb (up, down, stop), nothing attacks you, everything passed is real and in its true place, and the play is odd jobs plus a spacewalk.
## Rules
- 25 stops, evenly spaced on screen, each at its true altitude; between stops altitude rises by a constant ratio.
- Air temperature and pressure are the 1976 US Standard Atmosphere: computed to 86 km, table above.
- Below 3 km the air is free. Above it, climbing and working use oxygen; standing still does not. Sprinting costs twice as much a metre, logs no sights and misses the four bottles.
- Shift: 7 minutes. Out of time or oxygen ends the run with the pay so far.
- 8 jobs, three kinds: swing (press on green), press (hold, let go in green), level (stay beside a bobbing thing). A miss costs 15 pay and 3 oxygen; five misses sign the job off for 25. Climbing on skips a job.
- Spacewalk: no friction, a tether, three repairs. Arrive under 120 px/s or you bounce.
- Pay: job up to 100, sight 10, repair up to 150, oxygen left x3 if the light is off. Careful bot about 1,700, clumsy about 470; sprinting runs out of oxygen.
- `?run=N` starts below the last N stops, `?seed=` fixes the jobs. Neither is saved.
## Sources
- Atmosphere: pdas.com/bigtables.html (US Standard Atmosphere 1976). Everest pressure: iScience 2020, PMC7756134; height NPR 2020-12-08.
- Ladder 1 in 4: OSHA 3124 (a quarter of the working length). Vane: Penn State learningweather.psu.edu/node/40. Turbine hub 103 m: energy.gov "Wind Turbines: the Bigger, the Better".
- Drone 120 m: easa.europa.eu open category. Hot-air balloon 21,027 m: fai.org, Guinness. Tower 828 m: skyscrapercenter.com.
- Cloud weight: USGS "How much does a cloud weigh?". Swifts: Lund University. Kite: Guinness (4,879.54 m).
- Cabin 6,000 to 8,000 ft: CDC Yellow Book, air travel. Vulture: Laybourne, Wilson Bulletin 86(4), 1974.
- Boiling at 37 °C near 19 km: Armstrong limit, US Standard Atmosphere (63,000 ft). Ozone 3 mm: NASA ozonewatch.
- Weather balloon: weather.gov/upperair/factsheet, weather.gov/rev/upperair. Jump 41,419 m: FAI, Smithsonian.
- Thin balloon 53.7 km, 2.8 micrometres: JAXA isas.jaxa.jp/e/forefront/2014/saito. Night-shining clouds: NASA AIM.
- Meteors: amsmeteors.org/faq. 100 km line: FAI. Aurora: Canadian Space Agency, NOAA SWPC. Thin hot gas: noaa.gov/node/8394.
- Low satellite: ESA GOCE (about 255 km, ion engine). Station: ESA "Where is the ISS", NASA facts and figures (16 orbits, 5 miles a second).
