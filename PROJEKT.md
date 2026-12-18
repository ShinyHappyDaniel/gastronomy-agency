# Gastronomy Agency sajt 26-12-18

**Status:** pågår
**Uppdaterad:** 26-12-18

## Vad projektet är
Sajten för Gastronomy Agency, byggd efter Daniels designsystem och mockup. Statisk sajt på svenska och engelska med låtsasdata i webbläsaren tills databasen finns.

## Leverabler
- `bygg.py` generatorn. All text, alla kockar och all låtsasdata ligger här. Kör `python3 bygg.py`.
- `src/site.css` stil enligt designsystemets tokens.
- `src/site.js` shortlist, filter, formulär, kockens zon och admin.
- `src/assets/` logotyper och skissbilder.
- `site/` den byggda sajten. Det här är det som pushas till GitHub.

## Arbetsmaterial
- Inget än.

## Läge
- Inte pushat till GitHub än. Väntar på besked om skissbilderna.
- `INDEXERA = False` i bygg.py ger noindex på alla sidor. Sätt True när riktiga texter och bilder finns.
- `SITE_URL` i bygg.py är gastronomyagency.se. Domänen är inte kontrollerad.
- Inloggning är demoläge utan lösenord. Data sparas i localStorage, inte i en databas.
- Design-canvas i Claude: https://claude.ai/artifact/VEG9U89VzQhLLU5Y7orQSp

## Rör aldrig
- `FILES/` Daniels handoff-paket från designverktyget.
