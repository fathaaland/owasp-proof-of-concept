## Bezpečnost

**Riziko:** nízké / běžné / vysoké

- [ ] Riziko tasku je určené a odpovídá skutečným změnám
- [ ] Negativní akceptační kritéria mají testy
- [ ] U každého nového nebo změněného endpointu se oprávnění ověřuje na serveru, včetně cizích záznamů a tenantů
- [ ] Vstupy jsou validované, dotazy parametrizované a výstupy ošetřené
- [ ] Citlivá data nejsou v logu, chybových hláškách ani URL
- [ ] Chybové stavy nepovolí přístup ani nenechají operaci napolovic
- [ ] Důležité bezpečnostní události se logují
- [ ] Nové závislosti, změny konfigurace a CI jsou zkontrolované
- [ ] CI kontroly doběhly a prošly, případně mají schválenou výjimku
- [ ] Proběhlo bezpečnostní self-review v čistém kontextu
- [ ] U vysokého rizika proběhlo lidské review
- [ ] Výsledek je zapsaný v PR a odkaz v ClickUp tasku

**Výjimky** (důvod, schvalovatel, expirace; detaily zranitelností sem nepatří):
