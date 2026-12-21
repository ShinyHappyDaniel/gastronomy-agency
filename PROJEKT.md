# Gastronomy Agency sajt 26-12-18

**Status:** pågår
**Uppdaterad:** 26-12-18

## Vad projektet är
Sajten för Gastronomy Agency, byggd efter Daniels designsystem och mockup. Statisk sajt på svenska och engelska. Data och inloggning i Supabase.

## Leverabler
- `bygg.py` generatorn. All text, alla kockar och all låtsasdata ligger här. Kör `python3 bygg.py`.
- `src/site.css` stil enligt designsystemets tokens.
- `src/site.js` shortlist, filter, formulär, kockens zon och admin.
- `databas/` SQL för tabeller och åtkomstregler.
- `src/assets/` logotyper och skissbilder.
- `site/` den byggda sajten. Det här är det som pushas till GitHub.

## Arbetsmaterial
- Inget än.

## Läge
- Pushat 26-12-18 med skissbilder (Daniels beslut). Repo ShinyHappyDaniel/gastronomy-agency: källan på `main`, byggd sajt på `gh-pages`. Live: https://shinyhappydaniel.github.io/gastronomy-agency/
- Ny push: bygg, kopiera `site/` till en klon av `gh-pages` i scratchpad, pusha.
- `INDEXERA = False` i bygg.py ger noindex på alla sidor. Sätt True när riktiga texter och bilder finns.
- `SITE_URL` i bygg.py är gastronomyagency.se. Domänen är inte kontrollerad.
- Databas sedan 26-12-18: Supabase-projektet `atg-v75` (nkfxqteujqatmzwbnxrn), tabeller med prefixet `ga_`, lagring `ga-avtal`. ATG- och Fujifilm-tabellerna i samma projekt är orörda.
- Svartvit variant av startsidan sedan 26-12-21: `svartvit/` och `en/svartvit/`, samma innehåll men svartvita bilder (`*-sv.jpg`). Ligger inte i menyn eller sitemap. Välj en variant före lansering.
- Demoläge sedan 26-12-21: utan inloggning visar admin och kockens zon påhittade uppgifter, inget läses från eller sparas i databasen. Tas bort före lansering (`demoClient` i `src/site.js`, knapparna på logga in-sidan i `bygg.py`).
- Inloggning med länk via mejl. Vem som får åtkomst styrs av tabellen `ga_users` (sköts under Användare i admin).
- `databas/ga-schema-26-12-18.sql` är skriptet som skapade tabeller och regler. Redan kört.
- Design-canvas i Claude: https://claude.ai/artifact/VEG9U89VzQhLLU5Y7orQSp

## Rör aldrig
- `FILES/` Daniels handoff-paket från designverktyget.
