// Paleta sladěna s BeTy/EPP 2.0 — přesné hodnoty OB-v13-50
export const COLUMN_COLOR_PALETTE = [
  { hex: '#7c3aed', label: 'Fialová' },
  { hex: '#db2777', label: 'Růžová' },
  { hex: '#ca8a04', label: 'Žlutá' },
  { hex: '#ea580c', label: 'Oranžová' },
  { hex: '#16a34a', label: 'Zelená' },
  { hex: '#0891b2', label: 'Azurová' },
  { hex: '#2563eb', label: 'Modrá' },
  { hex: '#64748b', label: 'Šedá' },
];

export const SYSTEM_STATE_DEFAULT_COLORS = {
  KE_ZPRACOVANI: '#7c3aed',
  K_PREZENTACI:  '#db2777',
  PREDSTAVENO:   '#ca8a04',
  K_PODPISU:     '#ea580c',
  V_REALIZACI:   '#16a34a',
};

export const SYSTEM_STATES = [
  { code: 'KE_ZPRACOVANI', label: 'Ke zpracování', color: 'secondary', headerBg: '#ede9fe', headerText: '#5b21b6', accent: '#7c3aed' },
  { code: 'K_PREZENTACI',  label: 'K prezentaci',  color: 'info',      headerBg: '#fce7f3', headerText: '#9d174d', accent: '#db2777' },
  { code: 'PREDSTAVENO',   label: 'Představeno',   color: 'primary',   headerBg: '#fef9c3', headerText: '#854d0e', accent: '#ca8a04' },
  { code: 'K_PODPISU',     label: 'K podpisu',     color: 'warning',   headerBg: '#ffedd5', headerText: '#9a3412', accent: '#ea580c' },
  { code: 'V_REALIZACI',   label: 'V realizaci',   color: 'success',   headerBg: '#dcfce7', headerText: '#14532d', accent: '#16a34a' },
];

export const PRODUCT_TYPES = [
  { code: 'HYPOTEKA',        label: 'Hypotéka',          color: 'danger'    },
  { code: 'POJ_NEMOVITOSTI', label: 'Poj. nemovitosti',  color: 'warning'   },
  { code: 'POJ_VOZIDLA',     label: 'Poj. vozidla',      color: 'info'      },
  { code: 'ZIVOTNI_POJ',     label: 'Životní pojištění', color: 'success'   },
  { code: 'INVESTICE',       label: 'Investice',         color: 'primary'   },
  { code: 'OSTATNI',         label: 'Ostatní',           color: 'secondary' },
];

export const LEAD_SOURCES = [
  'Koupený', 'Doporučení', 'Vztahová síť', 'Marketing', 'Walk-in',
];

export const ADVISORS = [
  { id: 'adv-001', name: 'Petra Svobodová', initials: 'PS', color: '#0d6efd' },
  { id: 'adv-002', name: 'Tomáš Krejčí',   initials: 'TK', color: '#198754' },
  { id: 'adv-003', name: 'Jana Horáková',  initials: 'JH', color: '#dc3545' },
  { id: 'adv-004', name: 'Michal Blaha',   initials: 'MB', color: '#fd7e14' },
];

export const MANAGER = { id: 'mgr-001', name: 'Martin Novák', initials: 'MN', color: '#6f42c1' };

export const RECORD_TYPES = [
  { code: 'TASK',         label: 'Úkol',      icon: 'bi-check2-square',  color: 'primary'   },
  { code: 'MEETING',      label: 'Schůzka',   icon: 'bi-people',         color: 'success'   },
  { code: 'EVENT',        label: 'Událost',   icon: 'bi-calendar-event', color: 'info'      },
  { code: 'CALL',         label: 'Telefonát', icon: 'bi-telephone',      color: 'warning'   },
  { code: 'NOTE',         label: 'Poznámka',  icon: 'bi-sticky',         color: 'secondary' },
  { code: 'STATE_CHANGE', label: 'Stav',      icon: 'bi-arrow-right-circle', color: 'secondary' },
];

export const PRIORITIES = [
  { code: 'LOW',    label: 'Nízká'   },
  { code: 'MEDIUM', label: 'Střední' },
  { code: 'HIGH',   label: 'Vysoká'  },
];

export const PRIORITY_OPTIONS = [
  { code: 'LOW',    label: 'Nízká',   icon: 'bi-arrow-down-circle',      color: '#6c757d' },
  { code: 'MEDIUM', label: 'Střední', icon: 'bi-dash-circle',            color: '#fd7e14' },
  { code: 'HIGH',   label: 'Vysoká',  icon: 'bi-arrow-up-circle-fill',   color: '#dc3545' },
];

export const REMINDER_OPTIONS = [
  { value: 10,   label: '10 minut před začátkem' },
  { value: 30,   label: '30 minut před začátkem' },
  { value: 60,   label: '1 hodinu před začátkem' },
  { value: 1440, label: '1 den před začátkem'    },
];

export const CATEGORY_COLORS = [
  '#a78bfa', '#f87171', '#fb923c', '#facc15',
  '#4ade80', '#34d399', '#38bdf8', '#818cf8',
];

export const SOURCE_ICONS = {
  'Koupený':      'bi-currency-dollar',
  'Doporučení':   'bi-people-fill',
  'Vztahová síť': 'bi-diagram-3-fill',
  'Marketing':    'bi-megaphone-fill',
  'Walk-in':      'bi-person-walking',
};

export const CHECKLIST_TEMPLATES = {
  HYPOTEKA: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'h-01', text: 'Zjistit výši požadovaného úvěru a účel', sys: null },
      { id: 'h-02', text: 'Ověřit bonitu klienta (příjmy, závazky)', sys: null },
      { id: 'h-03', text: 'Zkontrolovat typ a stav nemovitosti', sys: null },
      { id: 'h-04', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'h-05', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'h-06', text: 'Připravit kalkulaci — min. 2 varianty fixace', sys: null },
      { id: 'h-07', text: 'Porovnat nabídky min. 3 bank', sys: null },
      { id: 'h-08', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
      { id: 'h-09', text: 'Naplánovat schůzku pro prezentaci', sys: null },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'h-10', text: 'Prezentovat nabídku klientovi osobně nebo online', sys: 'TIMELINE_HAS_MEETING' },
      { id: 'h-11', text: 'Zaznamenat zpětnou vazbu a námitky', sys: null },
      { id: 'h-12', text: 'Domluvit další postup / termín rozhodnutí', sys: null },
      { id: 'h-13', text: 'Vyplnit produktové atributy (výše, fixace, typ nemovitosti)', sys: 'PRODUCT_ATTRIBUTES_MIN' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'h-14', text: 'Shromáždit doklady: příjmy, výpis z katastru', sys: null },
      { id: 'h-15', text: 'Připravit odhad nemovitosti (doporučit odhadce)', sys: null },
      { id: 'h-16', text: 'Vyplnit žádost o hypotéku', sys: null },
      { id: 'h-17', text: 'Zkontrolovat pojistnou smlouvu k nemovitosti', sys: null },
      { id: 'h-18', text: 'Potvrdit termín podpisu s bankou', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'h-19', text: 'Předat kompletní dokumentaci bance', sys: null },
      { id: 'h-20', text: 'Hlídat termín čerpání úvěru', sys: null },
      { id: 'h-21', text: 'Informovat klienta o stavu schválení', sys: null },
    ]},
  ],

  ZIVOTNI_POJ: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'zp-01', text: 'Zjistit životní situaci a cíle pojištění', sys: null },
      { id: 'zp-02', text: 'Identifikovat klíčová rizika (pracovní neschopnost, invalidita, smrt)', sys: null },
      { id: 'zp-03', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'zp-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'zp-05', text: 'Připravit analýzu potřeb (finanční plán)', sys: null },
      { id: 'zp-06', text: 'Porovnat nabídky min. 2 pojišťoven', sys: null },
      { id: 'zp-07', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
      { id: 'zp-08', text: 'Připravit modelaci pojistného krytí', sys: null },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'zp-09', text: 'Prezentovat nabídku a vysvětlit krytí', sys: 'TIMELINE_HAS_MEETING' },
      { id: 'zp-10', text: 'Domluvit vyplnění zdravotního dotazníku', sys: null },
      { id: 'zp-11', text: 'Zaznamenat rozhodnutí nebo námitky', sys: null },
      { id: 'zp-12', text: 'Vyplnit produktové atributy (pojistná částka, rizika)', sys: 'PRODUCT_ATTRIBUTES_MIN' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'zp-13', text: 'Zajistit vyplněný zdravotní dotazník od klienta', sys: null },
      { id: 'zp-14', text: 'Zkontrolovat správnost osobních údajů v návrhu smlouvy', sys: null },
      { id: 'zp-15', text: 'Vysvětlit výluky a čekací doby', sys: null },
      { id: 'zp-16', text: 'Potvrdit způsob a výši platby pojistného', sys: null },
      { id: 'zp-17', text: 'Domluvit datum podpisu pojistné smlouvy', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'zp-18', text: 'Předat smlouvu ke zpracování pojišťovně', sys: null },
      { id: 'zp-19', text: 'Zkontrolovat pojistku po vystavení', sys: null },
      { id: 'zp-20', text: 'Informovat klienta o aktivaci pojištění', sys: null },
    ]},
  ],

  POJ_NEMOVITOSTI: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'pn-01', text: 'Zjistit typ a stav nemovitosti (byt, dům, chata)', sys: null },
      { id: 'pn-02', text: 'Ověřit zájem o pojištění domácnosti a odpovědnosti', sys: null },
      { id: 'pn-03', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'pn-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'pn-05', text: 'Zjistit pojistnou hodnotu nemovitosti', sys: null },
      { id: 'pn-06', text: 'Připravit nabídku: stavba, domácnost, odpovědnost', sys: null },
      { id: 'pn-07', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'pn-08', text: 'Prezentovat a porovnat nabídky pojišťoven', sys: 'TIMELINE_HAS_MEETING' },
      { id: 'pn-09', text: 'Vysvětlit rozdíl nová vs. časová cena', sys: null },
      { id: 'pn-10', text: 'Vyplnit produktové atributy (adresa, hodnota nemovitosti)', sys: 'PRODUCT_ATTRIBUTES_MIN' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'pn-11', text: 'Zkontrolovat adresu a popis nemovitosti v návrhu', sys: null },
      { id: 'pn-12', text: 'Ověřit seznam pojištěných věcí (domácnost)', sys: null },
      { id: 'pn-13', text: 'Potvrdit datum počátku pojištění', sys: null },
      { id: 'pn-14', text: 'Domluvit způsob podpisu (e-smlouva nebo papír)', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'pn-15', text: 'Předat smlouvu pojišťovně', sys: null },
      { id: 'pn-16', text: 'Zaslat klientovi potvrzení o pojištění', sys: null },
    ]},
  ],

  POJ_VOZIDLA: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'pv-01', text: 'Zjistit SPZ, značku, model a rok výroby vozidla', sys: null },
      { id: 'pv-02', text: 'Ověřit zájem o POV a/nebo havarijní pojištění', sys: null },
      { id: 'pv-03', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'pv-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'pv-05', text: 'Připravit nabídku POV a havarijního pojištění', sys: null },
      { id: 'pv-06', text: 'Ověřit dosavadní historii škod (bonus/malus)', sys: null },
      { id: 'pv-07', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'pv-08', text: 'Prezentovat varianty krytí a výši spoluúčasti', sys: 'TIMELINE_HAS_MEETING' },
      { id: 'pv-09', text: 'Vysvětlit asistenční služby a územní platnost', sys: null },
      { id: 'pv-10', text: 'Vyplnit produktové atributy (SPZ, typ pojištění)', sys: 'PRODUCT_ATTRIBUTES_MIN' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'pv-11', text: 'Zkontrolovat údaje o vozidle v návrhu (VIN, SPZ)', sys: null },
      { id: 'pv-12', text: 'Ověřit platnost technické kontroly', sys: null },
      { id: 'pv-13', text: 'Potvrdit datum počátku pojištění a způsob platby', sys: null },
      { id: 'pv-14', text: 'Domluvit způsob podpisu', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'pv-15', text: 'Předat smlouvu pojišťovně', sys: null },
      { id: 'pv-16', text: 'Předat klientovi zelenou kartu', sys: null },
    ]},
  ],

  INVESTICE: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'inv-01', text: 'Zjistit investiční cíl a horizont (střed / dlouhý)', sys: null },
      { id: 'inv-02', text: 'Vyplnit investiční dotazník (MiFID)', sys: null },
      { id: 'inv-03', text: 'Zjistit zkušenosti klienta s investicemi', sys: null },
      { id: 'inv-04', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'inv-05', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'inv-06', text: 'Připravit modelaci portfolia dle rizikového profilu', sys: null },
      { id: 'inv-07', text: 'Porovnat min. 2 investiční produkty nebo platformy', sys: null },
      { id: 'inv-08', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'inv-09', text: 'Prezentovat portfolio a vysvětlit rizika', sys: 'TIMELINE_HAS_MEETING' },
      { id: 'inv-10', text: 'Předat KIID / klíčové informace pro investory', sys: null },
      { id: 'inv-11', text: 'Zaznamenat rozhodnutí nebo dotazy klienta', sys: null },
      { id: 'inv-12', text: 'Vyplnit produktové atributy (částka, horizont, rizikový profil)', sys: 'PRODUCT_ATTRIBUTES_MIN' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'inv-13', text: 'Zkontrolovat výsledek investičního dotazníku (MiFID)', sys: null },
      { id: 'inv-14', text: 'Vysvětlit poplatky a podmínky výstupu z investice', sys: null },
      { id: 'inv-15', text: 'Připravit smlouvu nebo investiční příkaz', sys: null },
      { id: 'inv-16', text: 'Potvrdit výši a způsob první investice', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'inv-17', text: 'Odeslat podepsanou smlouvu na platformu', sys: null },
      { id: 'inv-18', text: 'Ověřit přijetí první investice', sys: null },
      { id: 'inv-19', text: 'Domluvit termín první revize portfolia', sys: null },
    ]},
  ],

  DEFAULT: [
    { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
      { id: 'def-01', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
      { id: 'def-02', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
      { id: 'def-03', text: 'Vybrat typ produktu a podkategorii', sys: 'PRODUCT_TYPE_FILLED' },
    ]},
    { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
      { id: 'def-04', text: 'Připravit nabídku', sys: null },
      { id: 'def-05', text: 'Uskutečnit alespoň 1 telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
    ]},
    { phase: 'PREDSTAVENO', label: 'Představeno', items: [
      { id: 'def-06', text: 'Prezentovat nabídku klientovi', sys: 'TIMELINE_HAS_MEETING' },
    ]},
    { phase: 'K_PODPISU', label: 'K podpisu', items: [
      { id: 'def-07', text: 'Připravit dokumentaci k podpisu', sys: null },
    ]},
    { phase: 'V_REALIZACI', label: 'V realizaci', items: [
      { id: 'def-08', text: 'Předat dokumentaci', sys: null },
    ]},
  ],
};

export const DEFAULT_CHECKLIST_TEMPLATE = CHECKLIST_TEMPLATES.DEFAULT;

export const MOCK_SUBCATEGORIES = [
  {
    id: 'sub-001',
    label: 'Penzijní připojištění',
    color: '#8b5cf6',
    icon: 'bi-piggy-bank',
    display_order: 1,
    is_active: true,
    checklist_template: [
      { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
        { id: 'pp-01', text: 'Zjistit stávající penzijní produkt klienta', sys: null },
        { id: 'pp-02', text: 'Ověřit výši státního příspěvku', sys: null },
        { id: 'pp-03', text: 'Doplnit KK', sys: 'CLIENT_CARD_EXISTS' },
        { id: 'pp-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
      ]},
      { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
        { id: 'pp-05', text: 'Porovnat min. 2 penzijní fondy', sys: null },
        { id: 'pp-06', text: 'Připravit kalkulaci příspěvků a výnosů', sys: null },
        { id: 'pp-07', text: 'Uskutečnit telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
      ]},
      { phase: 'PREDSTAVENO', label: 'Představeno', items: [
        { id: 'pp-08', text: 'Prezentovat fondové varianty a státní příspěvky', sys: 'TIMELINE_HAS_MEETING' },
        { id: 'pp-09', text: 'Zaznamenat rozhodnutí klienta', sys: null },
      ]},
      { phase: 'K_PODPISU', label: 'K podpisu', items: [
        { id: 'pp-10', text: 'Zkontrolovat správnost osobních údajů', sys: null },
        { id: 'pp-11', text: 'Připravit formulář přihlášky / převodní formulář', sys: null },
        { id: 'pp-12', text: 'Domluvit způsob podpisu', sys: null },
      ]},
      { phase: 'V_REALIZACI', label: 'V realizaci', items: [
        { id: 'pp-13', text: 'Předat přihlášku penzijní společnosti', sys: null },
        { id: 'pp-14', text: 'Zaslat klientovi potvrzení o zřízení', sys: null },
      ]},
    ],
  },
  {
    id: 'sub-002',
    label: 'Stavební spoření',
    color: '#f59e0b',
    icon: 'bi-house-heart',
    display_order: 2,
    is_active: true,
    checklist_template: [
      { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
        { id: 'ss-01', text: 'Zjistit cíl spoření (úvěr vs. úspora)', sys: null },
        { id: 'ss-02', text: 'Ověřit stávající stavební spoření klienta', sys: null },
        { id: 'ss-03', text: 'Doplnit KK', sys: 'CLIENT_CARD_EXISTS' },
        { id: 'ss-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
      ]},
      { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
        { id: 'ss-05', text: 'Porovnat spořitelny (Raiffeisen, ČSOB, Buřinka, Moneta)', sys: null },
        { id: 'ss-06', text: 'Připravit modelaci státní podpory', sys: null },
        { id: 'ss-07', text: 'Uskutečnit telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
      ]},
      { phase: 'PREDSTAVENO', label: 'Představeno', items: [
        { id: 'ss-08', text: 'Prezentovat varianty a výpočet státní podpory', sys: 'TIMELINE_HAS_MEETING' },
        { id: 'ss-09', text: 'Domluvit výši měsíčního vkladu', sys: null },
      ]},
      { phase: 'K_PODPISU', label: 'K podpisu', items: [
        { id: 'ss-10', text: 'Zkontrolovat osobní údaje ve smlouvě', sys: null },
        { id: 'ss-11', text: 'Potvrdit cílovou částku a dobu spoření', sys: null },
        { id: 'ss-12', text: 'Domluvit způsob podpisu', sys: null },
      ]},
      { phase: 'V_REALIZACI', label: 'V realizaci', items: [
        { id: 'ss-13', text: 'Předat smlouvu stavební spořitelně', sys: null },
        { id: 'ss-14', text: 'Zaslat klientovi číslo smlouvy', sys: null },
      ]},
    ],
  },
  {
    id: 'sub-003',
    label: 'Realitní obchod',
    color: '#16a34a',
    icon: 'bi-buildings',
    display_order: 3,
    is_active: true,
    checklist_template: [
      { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
        { id: 'ro-01', text: 'Zjistit záměr klienta (koupě / prodej / pronájem)', sys: null },
        { id: 'ro-02', text: 'Ověřit rozpočet / požadovanou lokalitu', sys: null },
        { id: 'ro-03', text: 'Doplnit KK', sys: 'CLIENT_CARD_EXISTS' },
        { id: 'ro-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
      ]},
      { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
        { id: 'ro-05', text: 'Připravit výběr nemovitostí / kupců', sys: null },
        { id: 'ro-06', text: 'Uskutečnit telefonát nebo prohlídku', sys: 'TIMELINE_HAS_CALL' },
      ]},
      { phase: 'PREDSTAVENO', label: 'Představeno', items: [
        { id: 'ro-07', text: 'Prohlídka nebo prezentace nabídky', sys: 'TIMELINE_HAS_MEETING' },
        { id: 'ro-08', text: 'Zaznamenat zpětnou vazbu a požadavky', sys: null },
      ]},
      { phase: 'K_PODPISU', label: 'K podpisu', items: [
        { id: 'ro-09', text: 'Zajistit rezervační smlouvu', sys: null },
        { id: 'ro-10', text: 'Koordinovat právní dokumentaci', sys: null },
        { id: 'ro-11', text: 'Potvrdit termín podpisu kupní smlouvy', sys: null },
      ]},
      { phase: 'V_REALIZACI', label: 'V realizaci', items: [
        { id: 'ro-12', text: 'Předat dokumentaci k vkladu do katastru', sys: null },
        { id: 'ro-13', text: 'Informovat klienta o dokončení převodu', sys: null },
      ]},
    ],
  },
];

export const FOLLOWUP_CONDITIONS = [
  { id: 'fc-01', label: 'Kolaudace nemovitosti — doložit kolaudační rozhodnutí', months: 24 },
  { id: 'fc-02', label: 'Dokončení výstavby — u rozestavěné nemovitosti', months: 24 },
  { id: 'fc-03', label: 'Vklad zástavního práva do katastru', months: 3 },
  { id: 'fc-04', label: 'Pojištění nemovitosti + vinkulace ve prospěch banky', months: 1 },
  { id: 'fc-05', label: 'Doložení účelu čerpání — faktury, kupní smlouva', months: 6 },
  { id: 'fc-06', label: 'Refinancování / doplacení původního úvěru', months: 3 },
  { id: 'fc-07', label: 'Aktualizace odhadu nemovitosti — u developerských projektů', months: 24 },
  { id: 'fc-08', label: 'Čerpání dalších tranší — dle harmonogramu', months: null },
];

export function getChecklistTemplate(productType, subcategoryId = null) {
  if (productType === 'OSTATNI') {
    if (subcategoryId) {
      const sub = MOCK_SUBCATEGORIES.find(s => s.id === subcategoryId);
      return sub ? sub.checklist_template : DEFAULT_CHECKLIST_TEMPLATE;
    }
    return DEFAULT_CHECKLIST_TEMPLATE;
  }
  return CHECKLIST_TEMPLATES[productType] || DEFAULT_CHECKLIST_TEMPLATE;
}

// Simplified branch-manager template (SP = Správce Pobočky)
export const SP_CHECKLIST_TEMPLATE = [
  { phase: 'KE_ZPRACOVANI', label: 'Ke zpracování', items: [
    { id: 'sp-01', text: 'Kontaktovat klienta a ověřit zájem', sys: null },
    { id: 'sp-02', text: 'Identifikovat hlavní potřebu', sys: null },
    { id: 'sp-03', text: 'Doplnit kontaktní údaje nebo propojit klientskou kartu', sys: 'CLIENT_CARD_EXISTS' },
    { id: 'sp-04', text: 'Vyplnit zdroj leadu', sys: 'SOURCE_FILLED' },
  ]},
  { phase: 'K_PREZENTACI', label: 'K prezentaci', items: [
    { id: 'sp-05', text: 'Připravit nabídku dle potřeby klienta', sys: null },
    { id: 'sp-06', text: 'Uskutečnit telefonát s klientem', sys: 'TIMELINE_HAS_CALL' },
    { id: 'sp-07', text: 'Naplánovat prezentační schůzku', sys: null },
  ]},
  { phase: 'PREDSTAVENO', label: 'Představeno', items: [
    { id: 'sp-08', text: 'Uskutečnit prezentaci nabídky', sys: 'TIMELINE_HAS_MEETING' },
    { id: 'sp-09', text: 'Zaznamenat rozhodnutí nebo námitky klienta', sys: null },
  ]},
  { phase: 'K_PODPISU', label: 'K podpisu', items: [
    { id: 'sp-10', text: 'Připravit smluvní dokumentaci', sys: null },
    { id: 'sp-11', text: 'Potvrdit termín a způsob podpisu', sys: null },
  ]},
  { phase: 'V_REALIZACI', label: 'V realizaci', items: [
    { id: 'sp-12', text: 'Předat dokumentaci ke zpracování', sys: null },
    { id: 'sp-13', text: 'Informovat klienta o dokončení', sys: null },
  ]},
];

export const CHECKLIST_TEMPLATE_SOURCES = {
  BT_GLOBAL: {
    id: 'BT_GLOBAL',
    name: 'BT (výchozí)',
    description: 'Detailní šablona Broker Trust přizpůsobená typu produktu',
    editedByName: 'Správce systému BT',
    editedAt: '2026-01-01',
  },
  SP: {
    id: 'SP',
    name: 'Od mého SP',
    description: 'Zjednodušená šablona pro standardní obchodní případy',
    editedByName: 'Martin Novák',
    editedAt: '2026-03-20',
  },
  CUSTOM: {
    id: 'CUSTOM',
    name: 'Moje',
    description: 'Vaše osobně nastavená šablona checklistu',
    editedByName: 'Petra Svobodová',
    editedAt: null,
  },
};

export function getCustomChecklistTemplate() {
  try {
    const raw = localStorage.getItem('obchflow_custom_template');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function saveCustomChecklistTemplate(template, userName = 'Petra Svobodová') {
  localStorage.setItem('obchflow_custom_template', JSON.stringify({
    template,
    savedAt: new Date().toISOString(),
    savedByName: userName,
  }));
}

export function getChecklistBySource(source, productType = null, subcategoryId = null) {
  if (source === 'BT_GLOBAL') {
    return getChecklistTemplate(productType, subcategoryId);
  }
  if (source === 'SP') return SP_CHECKLIST_TEMPLATE;
  if (source === 'CUSTOM') {
    const stored = getCustomChecklistTemplate();
    return stored?.template || DEFAULT_CHECKLIST_TEMPLATE;
  }
  return DEFAULT_CHECKLIST_TEMPLATE;
}
