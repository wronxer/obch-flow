# Obchodní nástěnka — PR-289 prototyp

Interaktivní React prototyp **Obchodní nástěnky** pro BeTy 2 (CRM Broker Trust). Prototyp slouží k ověření zadání PR-289 s týmem OMAP a stakeholdery a jako komunikační základ s vývojáři Havitu (Blazor + Bootstrap). Veškerá data jsou mockovaná — bez backendu, vše v paměti.

## Instalace a spuštění

```bash
npm install
npm run dev
```

Build pro produkci:

```bash
npm run build
npm run preview
```

## Tech stack

- **React 18** + Vite
- **Bootstrap 5.3** — vizuální základ shodný s Havit Blazor Bootstrap
- **Bootstrap Icons** — ikonová sada
- **@dnd-kit/core + @dnd-kit/sortable** — drag & drop kanban
- Žádný router — single page, přepínání pohledů přes React state
- Jazyk UI: čeština

## Implementované komponenty

### Layout
| Komponenta | Popis |
|---|---|
| `Sidebar` | Dark sidebar (240px, fixed), navigace, přepínač role Poradce/Manažer |
| `TopBar` | Záhlaví s filtry (produkt, zdroj, poradce), přepínač Moje/Tým, akce |

### Kanban
| Komponenta | Popis |
|---|---|
| `KanbanBoard` | Hlavní kontejner s DnD, archiv toggle, pravidla přetahování |
| `KanbanColumn` | Sloupec se záhlavím, droppable zóna (@dnd-kit), seznam karet |
| `ObchodniKarta` | Kartička aktivity — title, klient, source ikona, badge produktu, checklist progress, LF badge |
| `LegalFlowBlock` | Disabled blok napravo od kanbanu — LF není součástí dodávky |

### Detail aktivity
| Komponenta | Popis |
|---|---|
| `DetailDrawer` | Bootstrap offcanvas (480px desktop / fullscreen mobile), 4 záložky |
| `TimelineTab` | Chronologický seznam událostí s ikonami |
| `ChecklistTab` | 5 tabů (jeden per stav), checkboxy, progress bar |
| `ProduktTab` | Formulář atributů dle product_type (HYPOTEKA plný formulář, ostatní placeholder) |

### Dialogy
| Komponenta | Popis |
|---|---|
| `NovaAktivitaDialog` | Modal — vytvoření aktivity, validace název + zdroj |
| `SjednatDialog` | Modal — sjednání do LegalFlow, soft-gate warning checkliste |
| `DuplikovatDialog` | Modal — duplikace aktivity s novým názvem a stavem |
| `ArchivovatDialog` | Modal — archivace (Prohra s důvodem / Jiné) |

### Manažerský pohled
| Komponenta | Popis |
|---|---|
| `ManazerView` | Wrapper s agregovanými počty nad kanbanem |
| `SpravaSloupcuPanel` | Modal správy sloupců — vlastní labely, skrytí, pomocné sloupce |

### Sdílené
| Komponenta | Popis |
|---|---|
| `Badge` | Barevný Bootstrap badge pro stav, produkt nebo zdroj |
| `Avatar` | Kruhový avatar s iniciálami a barvou poradce |
| `Toast` (ToastContainer) | Toast notifikace fixed bottom-right, auto-dismiss 3s |

### Knihovna komponent
| Komponenta | Popis |
|---|---|
| `ComponentLibrary` | Přehled všech komponent s live preview, dostupná z navigace "Komponenty" |

## Poznámky

- Prototyp je **pouze mockovaný** — žádný backend, žádné API volání
- Přepínání role (Poradce/Manažer) slouží pro demo — mění viditelnost přepínače Moje/Tým a správy sloupců
- Drag & drop **zakázán** pro přetažení DO/Z stavu `V_REALIZACI` — toast upozornění
- LegalFlow je záměrně disabled blok — není součástí PR-289
- Vazba na Havit Blazor Bootstrap: komponenty odpovídají Bootstrap 5.3 třídám a konvencím
