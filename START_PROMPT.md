# Startovací prompt pro Claude Code

Zkopíruj a vlož celý tento text jako první zprávu v Claude Code.

---

Přečti nejdřív soubor CONTEXT.md (celý, bez přeskakování), pak TASKS.md.

Tvým úkolem je autonomně implementovat React + Bootstrap prototyp Obchodní nástěnky BeTy 2 dle těchto souborů.

Pravidla:
- Plň úkoly v TASKS.md přesně v pořadí shora dolů
- Po dokončení každého úkolu odškrtni checkbox `[x]` v TASKS.md a aktualizuj "Poslední dokončený úkol" a "Aktuální úkol"
- Neptej se na nic co je definováno v CONTEXT.md — rozhoduj autonomně
- Pokud narazíš na [DOPLNIT], použij rozumný placeholder a pokračuj
- Průběžně spouštěj `npm run dev` (nebo `npm run build`) pro ověření že kód funguje
- Pokud něco nefunguje, oprav to a pokračuj — neblokuj se

Začni s T-01. Pokračuj bez přerušení dokud není TASKS.md kompletně odškrtnutý nebo dokud nedostaneš novou instrukci.
