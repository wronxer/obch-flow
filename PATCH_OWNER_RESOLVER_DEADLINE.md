# PATCH: Fulltext/řazení + Vlastník vs. Řešitel + kopie KK + termín aktivity

## Přehled

| # | Změna | Demo dopad |
|---|---|---|
| 1 | Fulltext vyhledávání aktivit/klientů + řazení v TopBar | Střední |
| 2 | Manažerský pohled: zobrazení řešitele (ne jen vlastníka) na kartičce | Vysoký |
| 3 | Rozdělení Vlastník / Řešitel aktivity + samostatné akce Předat / Přiřadit | Vysoký |
| 4 | Nabídka zkopírování klientské karty novému vlastníkovi/řešiteli, pokud ji nemá | Vysoký |
| 5 | Termín (deadline) přímo na aktivitě | Střední |

---

## 1. Fulltext vyhledávání a řazení

- `src/utils/format.js` — `normalizeText()` (diakritika-insensitive), `SORT_FIELDS`, `sortActivities()`.
- `src/components/layout/TopBar.jsx` — vyhledávací pole + select řazení + toggle směru.
- `src/App.jsx` — filtr `filters.search` (název/klient) a řazení aplikováno na `filteredActivities`.

## 2–4. Vlastník vs. Řešitel + kopírování klientské karty

Motivace: aktivita může mít stálého vlastníka, ale reálně ji dočasně řeší někdo jiný (zástup,
předání práce). Zároveň systém zatím neumí sdílet jednu klientskou kartu mezi více poradci —
proto při změně vlastníka/řešitele kontrolujeme, zda cílový poradce už kartu daného klienta má
(shoda dle RČ / e-mailu / telefonu — `src/utils/clientMatch.js`), a pokud ne, nabídneme kopii.

- **Data:** `MOCK_CLIENTS` (mockData.js) rozšířeno o `advisor_id` (kdo kartu vlastní) a
  `birth_number` (RČ, mock). Aktivity mají nově `assignee_id/name/initials/color` (výchozí =
  vlastník, pokud není explicitně nastaveno — viz demo na act-012).
- **`useKanban.js`:** nový `clients` state (kopie `MOCK_CLIENTS`), `assignSolver()` (obdoba
  `transferActivity`, ale mění řešitele a zapisuje `ASSIGNEE_CHANGED` timeline záznam),
  `copyClientCard(sourceId, targetAdvisorId)` (vytvoří novou kartu s `copied_from`).
- **`TransferDialog.jsx`:** parametrizován `mode` (`owner` | `assignee`) — společné UI pro
  předání vlastnictví i přiřazení řešitele. Po výběru cílové osoby zkontroluje přes
  `findClientCardForAdvisor()`, zda už kartu klienta má; pokud ne, nabídne checkbox "Zkopírovat
  klientskou kartu" (default zapnuto). Po potvrzení aktivita dostane `client_card_id` nové/nalezené karty.
- **`ActivityDetailPage.jsx`:** `ActivitySidebar` nyní zobrazuje odděleně "Vlastník" (akce
  Předat) a "Řešitel" (akce Přiřadit), s poznámkou "Shodný s vlastníkem" / "Liší se od
  vlastníka". Overflow menu má novou položku "Přiřadit řešitele".
- **`ObchodniKarta.jsx`:** v manažerském pohledu (`showAvatar`) se vedle avataru vlastníka
  zobrazí i avatar řešitele (překryté kolečko), pokud se liší — teď je na první pohled vidět,
  kdo aktivitu reálně řeší.
- **`TimelineTab.jsx`:** nový typ záznamu `ASSIGNEE_CHANGED` (`AssigneeChangedItem`), analogicky
  k `OWNER_CHANGED`.

**Pozn.:** RČ pole je v prototypu mock (`birth_number`), reálná duplicitní kontrola poběží přes
existující službu hledání duplicit (Havit).

## 5. Termín aktivity

- Aktivita má nové pole `deadline_date` (nezávislé na termínech navázaných úkolů).
- `NovaAktivitaDialog.jsx` — pole termínu při zakládání aktivity.
- `ActivityDetailPage.jsx` (`InlineEditPanel`, `ActivitySidebar`) — editace a zobrazení termínu,
  po termínu zvýrazněno červeně.
- `ObchodniKarta.jsx` — řádek "Termín: DD.MM." na kartě, červeně pokud je po termínu.
- `SORT_FIELDS` — lze řadit aktivity podle termínu.

---

## Poznámky

- Body 2–4 (vlastník/řešitel + kopie KK) mají největší demo dopad — ukazují na kartičce i v
  detailu, kdo aktivitu reálně řeší, a řeší praktický důsledek chybějícího sdílení klientů mezi
  poradci.
- Demo data: `act-012` má vlastníka Michal Blaha, řešitele Petra Svobodová (zástup při
  dovolené) — vidět jako dvojitý avatar v manažerském pohledu.
- Demo duplicitní klient: Roman Blažek existuje jako karta `kk-108` (Jana Horáková) a
  `kk-stub-001` (Petra Svobodová) se stejným RČ — při předání aktivity `act-008` na Petru se karta
  najde a nekopíruje se; při předání na Tomáše Krejčího se karta nenajde a nabídne se kopie.
