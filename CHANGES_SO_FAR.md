# CHANGES_SO_FAR — Odchylky prototypu od PATCH zadání

Cíl: synchronizace s analytikem pro update Confluence zadání před implementací
FREQ-289-26/27/28 (T-78–T-82).

Poslední stav prototypu: T-77 dokončen, build OK.

---

## 1. Barevná paleta systémových stavů

**PATCH:** PATCH_COLUMN_COLOR — `SYSTEM_STATE_DEFAULT_COLORS` navrhoval Bootstrap
defaults: šedá (#6c757d), azurová (#0dcaf0), fialová (#6f42c1), žlutá (#ffc107), zelená (#198754).

**Implementováno:** Vivid custom paleta:
```
KE_ZPRACOVANI: '#7c3aed'  // fialová (indigo-700)
K_PREZENTACI:  '#db2777'  // tmavě růžová (pink-600)
PREDSTAVENO:   '#ca8a04'  // žlutohnědá (amber-600)
K_PODPISU:     '#ea580c'  // oranžová (orange-600)
V_REALIZACI:   '#16a34a'  // zelená (green-600)
```

**Navíc:** `SYSTEM_STATES` objekty mají nová pole `headerBg`, `headerText`, `accent`
pro pastelové záhlaví sloupců — nenaplánováno v žádném PATCH.

**Důvod:** Vizuální rozlišitelnost sloupců při demo prezentaci — Bootstrap defaults
jsou příliš blízké a nevýrazné.

---

## 2. MOCK_SUBCATEGORIES v constants.js (ne v mockData.js)

**PATCH:** PATCH_OSTATNI_SUBCATEGORY navrhoval `MOCK_SUBCATEGORIES` exportovat
z `mockData.js`.

**Implementováno:** `MOCK_SUBCATEGORIES` je v `/src/data/constants.js` (řádek 277),
spolu s `CHECKLIST_TEMPLATES` a `getChecklistTemplate()`.

**Důvod:** Zamezení cirkulárního importu — `constants.js` importuje `MOCK_SUBCATEGORIES`
pro `getChecklistTemplate()`, a `mockData.js` importuje `getChecklistTemplate` z `constants.js`.
Kdybychom MOCK_SUBCATEGORIES nechali v mockData.js, vznikl by cyklický import.

---

## 3. ActivityDetailPage.jsx — extra komponenta (full-page inline)

**PATCH:** PATCH_UI_REDESIGN navrhoval jen `ActivityDetailModal.jsx` (modal-xl).

**Implementováno:** Existují dvě varianty detailu:
- `ActivityDetailModal.jsx` — primární, modal-xl, otevírá se klikem na kartičku
- `ActivityDetailPage.jsx` — full-page inline varianta s `InlineEditPanel`
  pro editaci přímo na stránce (bez modalu)

`ActivityDetailPage.jsx` obsahuje `InlineEditPanel` komponentu pro inline editaci
polí (název, produkt, zdroj, hodnota OA) bez nutnosti otevírat dialog.

**Důvod:** Přidána pro pohodlnější přístup k editaci při demo prezentaci na větší
obrazovce (tablet/desktop).

---

## 4. ZaznamDetailModal.jsx — extra komponenta (detail záznamu)

**PATCH:** Žádný PATCH soubor nezmiňuje `ZaznamDetailModal.jsx`.

**Implementováno:** `/src/components/dialogs/ZaznamDetailModal.jsx` — modal pro
zobrazení a editaci existujícího záznamu z Timeline (read-only náhled + možnost
smazat). Používá `RECORD_TYPES`, `PRIORITY_OPTIONS`, `ADVISORS`, `MANAGER`
z constants.js.

**Důvod:** TimelineTab dle PATCH_FREQ289_19 má overflow menu "Upravit / Smazat".
Komponenta zajišťuje "zobrazení detailu" při kliku na záznam v Timeline — doplněno
při implementaci T-27b/T-27c.

---

## 5. RECORD_TYPES — přidán typ STATE_CHANGE

**PATCH:** PATCH_FREQ289_19 definoval 5 typů: TASK, MEETING, EVENT, CALL, NOTE.

**Implementováno:** 6 typů — přidán:
```js
{ code: 'STATE_CHANGE', label: 'Stav', icon: 'bi-arrow-right-circle', color: 'secondary' }
```

**Důvod:** MockData obsahuje systémové záznamy o přesunu stavu
(`type: 'STATE_CHANGE'`). Bez definice v RECORD_TYPES by TimelineTab nemohl
správně zobrazit ikonu a barvu těchto záznamů.

---

## 6. makeChecklistFromSource() / getChecklistBySource() — extra funkce

**PATCH:** PATCH_CHECKLIST_UPDATE a PATCH_OSTATNI_SUBCATEGORY navrhují jen
`makeChecklist(productType, subcategoryId)`.

**Implementováno:**
- `makeChecklistFromSource(source, productType, subcategoryId)` v `mockData.js`
- `getChecklistBySource(source, productType, subcategoryId)` v `constants.js`

`useKanban.addActivity()` přijímá volitelné pole `checklist_source` — pokud je
vyplněno, použije `makeChecklistFromSource()` místo výchozího `makeChecklist()`.

**Důvod:** Přidáno při implementaci PATCH_CHECKLIST_UPDATE pro podporu budoucích
šablon checklistů specifických per zdroj leadu (např. jiný checklist pro walk-in
vs. doporučení). Zatím není využito v UI, ale infrastruktura existuje.

---

## 7. SOURCE_ICONS — export z constants.js

**PATCH:** Žádný PATCH explicitně nevyžadoval `SOURCE_ICONS` v `constants.js`.

**Implementováno:** `SOURCE_ICONS` exportován z `constants.js` (řádek 87) —
mapuje stringy zdrojů na Bootstrap Icons:
```js
'Koupený' → 'bi-currency-dollar'
'Doporučení' → 'bi-people-fill'
atd.
```

**Důvod:** Zdroj ikon byl v CONTEXT.md, ale chyběl centrální export.
Přidáno při PATCH_UI_REDESIGN aby ObchodniKarta, ActivityDetailModal a
ActivitySidebar sdílely stejné mapování.

---

## 8. addActivity v useKanban — vždy nastavuje advisor na ADVISORS[0]

**PATCH:** PATCH_OWNER_CLIENT_STUB (T-79) plánuje přidat `owner_id` a
`created_by_id` na aktivity. Stávající addActivity zatím hardcoduje:
```js
advisor_id: 'adv-001',
advisor_name: 'Petra Svobodová',
```

**Implementováno:** useKanban.addActivity() (řádek 60–61) nekopíruje `currentUser`
do nové aktivity — vždy použije adv-001 (Petra Svobodová) bez ohledu na přihlášenou
roli.

**Důvod:** Owner/created_by koncept nebyl implementován do T-77. T-79 toto opraví.

---

## 9. DetailDrawer.jsx — zachován, ale nepoužívaný

**PATCH:** PATCH_UI_REDESIGN (T-33) navrhoval "smazat DetailDrawer.jsx, vytvořit
ActivityDetailModal.jsx".

**Implementováno:** `DetailDrawer.jsx` je ve `/src/components/detail/DetailDrawer.jsx`
a nebyl smazán. Žádný kód ho neimportuje — je to mrtvý kód.

**Důvod:** Opatrnost při refaktoringu — soubor zůstal jako záloha při přechodu
na modal. Lze smazat.

---

## 10. Předávání currentUser — prop drilling (ne Context API)

**PATCH:** PATCH_COMMENTS zmiňuje "předej z App context". PATCH_FREQ_21_22_23
říká "předej currentUser z App.jsx".

**Implementováno:** `currentUser` se předává jako prop přes prop drilling:
`App.jsx → ActivityDetailModal → CommentThread / ChecklistTab`.

Žádný React Context (`createContext`) pro currentUser není vytvořen.

**Důvod:** Pro rozsah prototypu je prop drilling dostačující a přehledný.
Context by byl vhodný při hlubším stromu komponent.

---

## 11. Klienti v mockData — client_card_id existuje

**Relevantní pro T-80 (proklik na klienta):**

Část aktivit v mockData.js má `client_card_id` vyplněno (např. `'kk-101'`).
PATCH_OWNER_CLIENT_STUB (FREQ-289-27) počítá s tímto polem pro proklik.

`ActivityDetailModal.jsx` (ActivitySidebar) na řádku 59–62 má **placeholder odkaz**
`href="#"` pro kartu klienta — jen zobrazí text, klik je zrušen `e.preventDefault()`.
T-80 tuto část nahradí reálným `<a href="/klient/...">` s `target="_blank"`.

---

## Shrnutí pro analytika

| Oblast | PATCH navrhoval | Reálně | Dopad |
|---|---|---|---|
| Barvy stavů | Bootstrap defaults | Vivid custom paleta | Vizuální, nelze použít Bootstrap class tokeny |
| MOCK_SUBCATEGORIES | v mockData.js | v constants.js | Import pořadí závisí na nové lokaci |
| Detail aktivity | 1 komponenta (modal) | 2 komponenty (modal + page) | Confluence: zmínit obě varianty |
| Záznam detail | — | ZaznamDetailModal.jsx | Nová komponenta nenaplánovaná v PATCH |
| RECORD_TYPES | 5 typů | 6 typů (+STATE_CHANGE) | Confluence: doplnit STATE_CHANGE |
| Checklist zdroj | — | makeChecklistFromSource() | Infrastruktura pro budoucí per-zdroj šablony |
| Owner na aktivitě | T-79 | Hardcoded adv-001 | T-79 opraví |
| DetailDrawer.jsx | Smazat | Zůstal (mrtvý kód) | Smazat po T-82 |
| currentUser | Context API | Prop drilling | V prototypu OK |
| Proklik na klienta | T-80 | Placeholder href="#" | T-80 opraví |
