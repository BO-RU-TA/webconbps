# item-list-button

A custom button in the header of a WEBCON BPS item list that writes one value into a column in every row.

WEBCON BPS has no supported way to add your own buttons to an item list header. This form rule adds one through the DOM
and sets the values with the standard form function `SetSubTypedValue()`, so dependent fields recalculate as after a manual edit.
Nothing is written to the database until the document is saved as usual. No SQL, no server-side actions.

The example adds **Set margin** to the `Researches` item list and fills its `Margin` column.

## Contents

```
set-margin-button.js    # form rule, JavaScript mode, run on page load
```

## How it works

- `allowed()` shows the button only in edit mode (`G_EDITMODE`) and on one workflow step (`G_WFSTEP`, format `ID#Name`).
- `install()` finds the item list container `SubElems_<list ID>` and the list label, and appends the button to the label's header.
- The button opens a small dialog with a number field (default `0`, comma or dot as decimal separator). Enter applies, Escape cancels.
- **Apply** loops over the rows: `SubelementCountRows()` returns the row count, `SetSubTypedValue()` sets the column in each row (rows are numbered from 1).
- WEBCON renders the form dynamically, so a `MutationObserver` puts the button back whenever the list is re-rendered,
  and removes it (and an open dialog) when the form leaves the allowed step or mode.
  Running the rule again disconnects the previous observer.

## Adapting it

| What | Where in the script |
|---|---|
| item list ID | `const ID = 1211` |
| workflow step ID | `const STEP = '1003'` |
| column | `'DET_Value8'` in `SetSubTypedValue()` (the column's technical name) |
| list label shown on the form | `'Researches'` in `install()` |
| button text, dialog text, validation | `install()`, `openDialog()`, `apply()` |

## Installation

Menu names below are from the Polish Designer Studio UI, with a translation.

1. Designer Studio → the process → *Konfiguracja* → *Reguły formularza* (form rules) → new rule,
   *Tryb edycji* (edit mode) **Tryb JavaScript**, paste `set-margin-button.js`.
2. Open the workflow step → *Formularze w bieżącym kroku* (forms in the current step)
   → *Formularz podstawowy - zachowanie* (basic form, behaviour)
   → add the rule to *Reguła formularza do uruchomienia przy ładowaniu strony* (form rule run on page load).
3. *Zapisz i publikuj proces* (save and publish the process).

## Limitations

- This is not an official extension API. The script depends on the form HTML (`SubElems_<ID>`,
  `.wfUpsideControlDisplayName`, `.wfUpsidePanelLabels`), which can change between WEBCON versions.
  Tested on WEBCON BPS 2026.1.6. Check the button after every platform upgrade.
- Hiding the button is not a permission. Who can edit the column is decided by the field settings on the step.

## License

MIT, see [LICENSE](../LICENSE).
