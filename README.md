# PoC: bezpečnostní brána podle OWASP Top 10

Malá demo aplikace (faktury dvou firem), která ukazuje, jak mohou **negativní akceptační kritéria jako testy** zablokovat merge. Aplikace v `app/vulnerable.js` je záměrně zranitelná a nesmí se nasazovat.

## Spuštění

Potřeba je Node 24, žádné závislosti se neinstalují. Testy spouštějí server jen na `127.0.0.1`.

```bash
npm run demo
```

Samostatně: `npm run test:security` (opravená verze, projde) a `npm run test:vulnerable` (zranitelná, selže).

## Ověřený výsledek (lokálně, 1. 12. 2026)

| Scénář | Zranitelná | Opravená |
| --- | --- | --- |
| 3 běžné funkce | prošly | prošly |
| A07: požadavek bez tokenu dostane 401 | prošel | prošel |
| A01: cizí faktura | **selhal** | prošel |
| A05: SQL injection | **selhal** | prošel |
| A10: neznámá role smí exportovat | **selhal** | prošel |
| A09: chybí log odmítnutí | **selhal** | prošel |
| A10: interní detail v chybě | **selhal** | prošel |

Celkem: zranitelná 4 prošly a 5 selhalo (merge zablokován), opravená 9 z 9.

**Poučení z tvorby:** první verze testu na chybovou hlášku hledala zakázaná slova a na zranitelné verzi prošla. Bezpečnostní test je potřeba vidět selhat na chybném kódu.

## Soubory

- `test/security.test.js`: negativní i pozitivní scénáře
- `app/vulnerable.js`, `app/fixed.js`: porovnání chyb a oprav
- `scripts/demo.js`: ověří, že brána první verzi zastaví a druhou pustí
- `.github/workflows/security.yml`: návrh sdíleného workflow
- `.github/pull_request_template.md`: checklist pro PR

## Co PoC neověřuje

- **Workflow na GitHubu neběželo.** Zkontrolovaná je jen syntaxe YAML. Příkazy a image scannerů nejsou vyzkoušené.
- **Gitleaks, Semgrep a OSV-Scanner neběžely.** Nelze tedy tvrdit, které z demo chyb by zachytily.
- ZAP, DAST a pentest součástí nejsou.
- Testy pokrývají jen uvedené scénáře. A02, A03, A04, A06 a A08 nepokrývají. Úspěch testů neznamená, že je aplikace bezpečná.
- Brána blokuje merge až tehdy, když je check v nastavení větve (branch protection nebo ruleset) povinný.

## Návrh pravidel, která workflow zatím neumí

- Gitleaks prochází celou historii bez baseline.
- OSV-Scanner blokuje každý nález, ne jen nový high nebo critical. Bez lockfile je potřeba jeho chování ověřit.
- Semgrep `ERROR` neodpovídá přesně úrovním high a critical.
- Chybí zápis výsledků, schvalování výjimek a jejich expirace.

## Přenesení do projektu

1. Pro nejrizikovější endpointy napsat testy se dvěma uživateli z různých firem a s různými rolemi.
2. Ověřit, že na chybném kódu selžou.
3. Přidat je do CI a nastavit jako povinný check.
4. Potom přidávat scannery po jednom, nejdřív bez blokování.
