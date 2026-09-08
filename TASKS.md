# TASKS: PR-289 Obchodní nástěnka — prototyp

## Instrukce pro Claude Code
1. Vždy nejdřív přečti CONTEXT.md (celý)
2. Plň úkoly shora dolů, jeden po druhém
3. Po dokončení každého úkolu odškrtni `[x]` a commitni (pokud je git k dispozici)
4. Pokud narazíš na otevřený bod [DOPLNIT], použij rozumný placeholder a pokračuj
5. Neptej se na nic co je v CONTEXT.md — rozhoduj autonomně
6. Po dokončení všech úkolů spusť `npm run build` a ověř, že build proběhne bez chyb

---

## FÁZE 1: Scaffold a základní struktura

- [x] **T-01** Vytvoř Vite + React projekt: `npm create vite@latest obchodni-nastěnka -- --template react`. Nainstaluj závislosti: `bootstrap@5.3`, `bootstrap-icons`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`. Smaž výchozí App.css a vite.svg.

- [x] **T-02** Vytvoř adresářovou strukturu dle CONTEXT.md (všechny složky a prázdné .jsx soubory). Přidej import Bootstrapu a Bootstrap Icons do `main.jsx`.

- [x] **T-03** Vytvoř `/src/data/constants.js` s `SYSTEM_STATES`, `PRODUCT_TYPES`, `LEAD_SOURCES`, `ADVISORS`, `MANAGER`.

- [x] **T-04** Vytvoř `/src/data/mockData.js` s minimálně 14 aktivitami (3–4 aktivity v KE_ZPRACOVANI, 3 v K_PREZENTACI, 2 v PREDSTAVENO, 2 v K_PODPISU, 2 v V_REALIZACI s mock lf_substate_label, 1 archivovaná ARCHIVED_LOSS). Použij realistická česká jména, různé product_type, různé sources, různí poradci z ADVISORS.

---

## FÁZE 2: Layout

- [x] **T-05** Implementuj `Sidebar.jsx` — Bootstrap dark sidebar (fixed left, 240px), logo "BeTy 2", navigační položky (Obchodní nástěnka, Karta klienta placeholder, Přehledy placeholder, Nastavení placeholder, Komponenty), spodní sekce s avatarem a přepínačem role (Poradce ↔ Manažer).

- [x] **T-06** Implementuj `TopBar.jsx` — záhlaví nástěnky s názvem "Obchodní nástěnka", přepínačem "Moje / Můj tým" (zobrazí se jen pro roli Manažer), tlačítkem "+ Nová aktivita", tlačítkem ⚙️ (správa sloupců, jen Manažer), filter barem (product_type multiselect, source select).

- [x] **T-07** Implementuj `App.jsx` — hlavní layout (sidebar + content area), globální state (currentView, currentRole, selectedActivity, toasts), context provider nebo prop drilling.

---

## FÁZE 3: Sdílené komponenty

- [x] **T-08** Implementuj `Badge.jsx` — reusable barevný Bootstrap badge, props: `type` ('state'|'product'|'source'), `code`. Mapuje code na label a color z constants.

- [x] **T-09** Implementuj `Avatar.jsx` — kruhový avatar s iniciálami a barvou poradce. Props: `advisor` objekt nebo `name`, `size` ('sm'|'md').

- [x] **T-10** Implementuj `Toast.jsx` — Bootstrap toast kontejner (fixed bottom-right). API: `showToast(message, type)` kde type je 'success'|'danger'|'warning'. Auto-dismiss 3s.

---

## FÁZE 4: Kanban — jádro prototypu

- [x] **T-11** Implementuj `ObchodniKarta.jsx` — Bootstrap card s: title (bold), client_name (podtitulek nebo "Anonymní lead"), source ikona (Bootstrap Icons: 💰 koupený, 👥 doporučení atd.), product_type badge, checklist_progress badge (X/Y, barva dle splnění), "Sjednáno" badge pokud has_lf, lf_substate_label pokud V_REALIZACI (zelený text), avatar poradce (zobrazí se v manažerském pohledu). Klik → callback onCardClick.

- [x] **T-12** Implementuj `KanbanColumn.jsx` — sloupec s záhlavím (barevný state badge, label, count), droppable zóna (@dnd-kit), seznam ObchodniKarta, tlačítko "+ Nová aktivita" v záhlaví (prefill state). Pokud je sloupec V_REALIZACI, záhlaví má zelenou left-border akcent.

- [x] **T-13** Implementuj `LegalFlowBlock.jsx` — disabled blok napravo od kanbanu (za V_REALIZACI sloupcem). Vizuálně oddělený (dashed border, opacity 0.5). Obsah: nadpis "LegalFlow / EPP 2.0", podtitulek "Není součástí této dodávky", ikona zámku, krátký popis co LF řeší.

- [x] **T-14** Implementuj `KanbanBoard.jsx` — DndContext (@dnd-kit), horizontální layout 5 sloupců + LegalFlowBlock, handling onDragEnd (kontrola pravidel V_REALIZACI — toast při pokusu přetáhnout do/z V_REALIZACI přes D&D), aktualizace state.

- [x] **T-15** Implementuj `useKanban.js` hook — state aktivit (z mockData), funkce: moveActivity(id, newState), addActivity(data), updateActivity(id, data), archiveActivity(id, reason), sjednat(id). Zahrnuje validaci pravidel.

---

## FÁZE 5: Detail aktivity

- [x] **T-16** Implementuj `TimelineTab.jsx` — chronologický seznam timeline záznamů. Každý záznam: ikona dle type, label, datum, note. Tlačítko "+ Nový záznam" (jen mock, přidá placeholder záznam).

- [x] **T-17** Implementuj `ChecklistTab.jsx` — 5 Bootstrap tabů (jeden per systémový stav), v každém: seznam checkbox položek (5 placeholderů), progress bar, badge X/Y. Aktuální stav aktivity = aktivní tab. Pokud V_REALIZACI → read-only (disabled checkboxy s info textem).

- [x] **T-18** Implementuj `ProduktTab.jsx` — zobrazí formulář dle product_type. Pro HYPOTEKA: výše úvěru (number), typ nemovitosti (select), délka fixace (select), účel (select). Pro ostatní product_type: jednoduchý placeholder "Produktové atributy pro [type] — bude upřesněno". Pokud product_type null: "Vyberte typ produktu v záložce Detail".

- [x] **T-19** Implementuj `DetailDrawer.jsx` — Bootstrap offcanvas (end, šířka 480px desktop / fullscreen mobile). Záhlaví: title aktivity, stav badge, tlačítka Sjednat (primary) | Duplikovat | Archivovat | Zavřít. Tělo: 4 Bootstrap tabs (Detail | Produkt | Checklist | Časová osa). Záložka Detail: title, stav dropdown, source, product_type, client_name, poznámka, metadata.

---

## FÁZE 6: Dialogy

- [x] **T-20** Implementuj `NovaAktivitaDialog.jsx` — Bootstrap modal. Pole dle CONTEXT.md. Validace: název a source povinné. Po uložení: přidá aktivitu přes useKanban, zavře modal, toast "Aktivita vytvořena".

- [x] **T-21** Implementuj `SjednatDialog.jsx` — Bootstrap modal. Obsah dle CONTEXT.md. Soft-gate warning (žlutá alert) pokud checklist nedokončen. Po potvrzení: volá useKanban.sjednat(), aktivita → V_REALIZACI, toast "LegalFlow byl založen ✓".

- [x] **T-22** Implementuj `DuplikovatDialog.jsx` — Bootstrap modal. Zobrazí: kopírovaná pole (klient, source, product_type), editovatelný název, výchozí stav (select). Po uložení: přidá duplikát s duplicated_from = původní id, toast "Aktivita duplikována".

- [x] **T-23** Implementuj `ArchivovatDialog.jsx` — Bootstrap modal. Radio: Prohra (s důvodem — select: Nezájem | Jiný poradce | Nefinancovatelné | Prohra konkurence | Odloženo | Jiné) | Jiné (text). Po potvrzení: archivuje aktivitu, zavře drawer, toast "Aktivita archivována".

---

## FÁZE 7: Manažerský pohled

- [x] **T-24** Implementuj `SpravaSloupcuPanel.jsx` — Bootstrap modal/offcanvas. Tabulka 5 systémových stavů: System state (readonly) | Default label (readonly) | Můj label (input) | Skrytý (checkbox). Tlačítko "+ Přidat pomocný sloupec" → inline řádek: Název | Mapování na stav (select) | Pořadí. Uložit nastavení → aktualizuje manažerský config v state.

- [x] **T-25** Implementuj `ManazerView.jsx` — wrapper pro manažerský pohled. Rozšiřuje KanbanBoard o: zobrazení avatarů poradců na kartičkách, filter poradce (multiselect v TopBar), agregované počty v záhlaví sloupce (celkem / poradce A / poradce B). Read-only mode pro cizí aktivity (klik otevře detail, ale akce Sjednat/Archivovat jsou disabled s tooltipem "Manažer nemůže editovat aktivity poradce").

---

## FÁZE 8: Archiv

- [x] **T-26** Přidej toggle "Archiv" nad kanbanem. Pokud aktivní: zobrazí archivované aktivity jako ztlumený (opacity-50) seznam pod kanbanem nebo jako samostatnou sekci. Každá archivovaná aktivita má badge dle archive_status (šedá "Jiné" | červená "✗ Prohra" | zelená "✓ Výhra") a tlačítko "Obnovit" → vrátí do posledního stavu.

---

## FÁZE 9: Component Library stránka

- [x] **T-27** Implementuj `ComponentLibrary.jsx` — stránka dostupná z navigace "📚 Komponenty". Obsah:
  - Sekce "Základní" s live preview: Badge (všechny stavy), Avatar (všichni poradci), Toast demo button
  - Sekce "Kanban" s live preview: ObchodniKarta (3 varianty: bez KK, s KK, V_REALIZACI), KanbanColumn (zkrácená)
  - Sekce "Formuláře" s live preview: NovaAktivitaDialog trigger, SjednatDialog trigger
  - Tabulka komponent: Název | Soubor | Props | Popis

---

## FÁZE 10: Polish a finalizace

- [x] **T-28** Přidej `index.css` s minimálními custom styly:
  - BT primární barva (lze přepsat CSS variable)
  - Sidebar fixed layout
  - Kanban horizontal scroll pro mobile (CSS scroll-snap)
  - Kartička hover efekt (box-shadow)
  - V_REALIZACI kartička green left-border
  - Offcanvas šířka 480px pro desktop

- [x] **T-29** Zkontroluj responsivitu: na viewportu 375px (iPhone) musí fungovat kanban (horizontální scroll), detail drawer (fullscreen), dialogy (fullscreen modal). Přidej `d-md-block` / `d-none` pro sidebar (na mobile sidebar jako offcanvas).

- [x] **T-30** Spusť `npm run build`. Oprav všechny build errory a ESLint warnings. Výsledný build musí být funkční jako statický HTML (ověřit přes `npm run preview`).

- [x] **T-31** Vytvoř `README.md` s:
  - Popisem projektu (1 odstavec)
  - Instalace a spuštění (`npm install && npm run dev`)
  - Seznam implementovaných komponent s popisem
  - Poznámka o tech stacku a vazbě na Havit Blazor + Bootstrap

---

---

## FÁZE 8: Interní komentáře (FREQ-289-25)

- [x] **T-72** Přidej comments[] do mockData.js — na 3 aktivitách (act-001, act-003, act-005) předvyplň realistické komentáře (mix autorů, @mention, jedno "upraveno")
- [x] **T-73** Aktualizuj useKanban.js — addComment(), editComment(), deleteComment()
- [x] **T-74** Vytvoř CommentThread.jsx — CommentBubble s avatarem, jménem, časem, renderBody (@mention), hover akce (Upravit/Smazat), edit mode inline, prázdný stav, @mention autocomplete dropdown, Ctrl+Enter submit, počítadlo znaků
- [x] **T-75** Přidej záložku "Komentáře" do ActivityDetailModal.jsx s badge počtu; předej onAddComment/onEditComment/onDeleteComment/currentUser z App.jsx
- [x] **T-76** Přidej chat indikátor na ObchodniKarta.jsx (bi-chat-dots + počet, jen pokud > 0)
- [x] **T-77** Ověřeno: formatRelativeDate existuje v utils/format.js; build proběhl bez chyb

---

---

## FÁZE 9: Owner, proklik, typeahead (FREQ-289-26/27/28)

- [x] **T-78** Vygeneruj CHANGES_SO_FAR.md — shrň odchylky od PATCH souborů pro analytika

- [x] **T-79** FREQ-289-26: owner_id/created_by_id derivace v activitiesWithProgress, transferActivity() v useKanban, TransferDialog.jsx, Owner sekce v ActivitySidebar, "Předat aktivitu" v dropdown, OWNER_CHANGED demo záznamy v act-005 + act-008, OWNER_CHANGED rendering v TimelineTab, "nově" badge na ObchodniKarta

- [x] **T-80** FREQ-289-27: ClientCardMock.jsx placeholder, routing /klient/:id v App.jsx, klikatelný proklik na klienta v ActivitySidebar (target=_blank, bi-box-arrow-up-right)

- [x] **T-81** FREQ-289-28: MOCK_CLIENTS v mockData.js, ClientTypeahead.jsx, nahrazení textového inputu klienta v NovaAktivitaDialog, stub client v addActivity(), CLIENT_CREATED record v TimelineTab

- [x] **T-82** Otestuj: 1) Předání aktivity — TransferDialog se otevře, owner se změní, timeline má OWNER_CHANGED; 2) Klik na klienta otevře placeholder v novém tabu; 3) Typeahead najde existující klienty + nabídne vytvořit nového

---

## FÁZE 10: OMAP meeting patch (PATCH_OMAP_MEETING.md)

- [x] **T-83** CHANGES_SO_FAR.md — přepiš aktuálním stavem před implementací
- [x] **T-84** (A) Cíleně neprovedený krok — excluded pole, excludeChecklistItem(), 3-stavový render, progress vyluč excluded, šablona vynech excluded
- [x] **T-85** (B) ChecklistCompleteBadge komponenta, použij v Timeline STATE_CHANGE + záhlaví sloupce
- [x] **T-86** (C) Barvení celého sloupce — pozadí + záhlaví, paleta bez hex inputu
- [x] **T-87** (D) DeleteConfirmDialog (2-stupňový), deleteActivity(), archiv klikatelný + Obnovit
- [x] **T-88** (E) FOLLOWUP_CONDITIONS, FollowupConditionsDialog, generateFollowupTasks(), tlačítko v checklistu hypotéky, is_followup_condition flag
- [x] **T-89** (F) Přílohy u TASK — upload zóna (mock), seznam, remove
- [x] **T-90** (G) Delegace celofiremní (osobní číslo), notifikace vždy, manažer edituje podřízené
- [x] **T-91** (H) MobileKanban — 1 stav, přepínač, tečky, desktop/mobil breakpoint 768px
- [x] **T-92** Build OK — 60 modulů, 0 chyb, 442 kB JS

---

---

## FÁZE 11: Vyhledávání/řazení + Vlastník vs. Řešitel + termín (PATCH_OWNER_RESOLVER_DEADLINE.md)

- [x] **T-93** Fulltext vyhledávání aktivit/klientů + řazení (datum, hodnota, termín) v TopBar
- [x] **T-94** Rozdělení Vlastník / Řešitel — assignee_id na aktivitě, ActivitySidebar zobrazuje obě role, overflow menu "Přiřadit řešitele"
- [x] **T-95** Manažerský pohled — dvojitý avatar (vlastník + řešitel) na kartičce, pokud se liší
- [x] **T-96** Kontrola duplicitní klientské karty (RČ/e-mail/telefon) při předání/přiřazení + nabídka kopírování karty novému vlastníkovi/řešiteli (clientMatch.js, copyClientCard)
- [x] **T-97** Termín (deadline_date) přímo na aktivitě — založení, editace, karta, řazení
- [x] **T-98** Build OK

## Stav

Poslední dokončený úkol: T-98
Aktuální úkol: —
