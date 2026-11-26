// WEBCON BPS form rule (JavaScript mode), run on page load.
// Adds a "Set margin" button to the header of the Researches item list.
// The button writes one value into the Margin column of every row.
(function () {
    const ID = 1211;                  // item list ID
    const STEP = '1003';              // workflow step ID where the button is shown
    const BTN = 'set-margin-btn';
    const OBS = '__marginObserver';

    function allowed() {
        return String(window.G_EDITMODE).toLowerCase() === 'true' &&
               String(window.G_WFSTEP || '').split('#')[0] === STEP;
    }

    function install() {
        const old = document.getElementById(BTN);
        const list = document.getElementById('SubElems_' + ID);

        if (!allowed() || !list) {
            old?.remove();
            return;
        }

        const label = [...document.querySelectorAll('.wfUpsideControlDisplayName')]
            .find(e => e.textContent.trim() === 'Researches');

        const header = label?.closest('.wfUpsidePanelLabels');
        if (!header) {
            old?.remove();
            return;
        }

        if (old && header.contains(old)) return;
        old?.remove();

        const button = document.createElement('button');
        button.id = BTN;
        button.type = 'button';
        button.textContent = 'Set margin';
        button.style.cssText =
            'margin-left:16px;padding:5px 12px;background:#0078d4;' +
            'color:white;border:0;border-radius:4px;cursor:pointer';

        button.onclick = openDialog;
        header.append(button);
    }

    function openDialog() {
        if (!allowed()) return;
        if (document.getElementById('margin-popup')) return;

        const popup = document.createElement('div');
        popup.id = 'margin-popup';
        popup.style.cssText =
            'position:fixed;inset:0;z-index:99999;background:#0006;' +
            'display:flex;align-items:center;justify-content:center';

        popup.innerHTML = `
            <div role="dialog" aria-modal="true" aria-label="Set margin"
                 style="background:white;padding:24px;border-radius:8px;
                        width:360px;max-width:90vw;box-sizing:border-box;
                        box-shadow:0 12px 36px #0003;color:#242424">
                <h3 style="margin:0 0 12px">Set margin</h3>
                <p style="color:#666;font-size:13px;margin-bottom:20px">
                    Apply the same margin to all Researches rows.
                </p>
                <label for="margin-input">Margin</label>
                <div style="display:flex;align-items:center;border:1px solid #bbb;
                            border-radius:4px;margin-top:7px">
                    <input id="margin-input" value="0" inputmode="decimal"
                           style="flex:1;min-width:0;padding:9px;border:0;
                                  outline:none;background:transparent">
                    <span style="padding:0 12px">%</span>
                </div>
                <div id="margin-error" style="color:#c42b1c;
                     font-size:12px;min-height:20px;margin-top:5px"></div>
                <div style="display:flex;justify-content:flex-end;
                            gap:8px;margin-top:14px">
                    <button type="button" id="margin-cancel">Cancel</button>
                    <button type="button" id="margin-apply"
                            style="background:#0078d4;color:white;
                                   border:0;padding:8px 18px;
                                   border-radius:4px">Apply</button>
                </div>
            </div>`;

        document.body.append(popup);

        const input = popup.querySelector('#margin-input');
        const error = popup.querySelector('#margin-error');

        function close() {
            popup.remove();
            document.removeEventListener('keydown', keydown, true);
        }

        function apply() {
            if (!allowed()) {
                error.textContent = 'Form is not editable on this step.';
                return;
            }

            const raw = input.value.trim().replace(',', '.');
            const value = Number(raw);

            if (!raw || !Number.isFinite(value) || value < 0) {
                error.textContent = 'Enter a valid margin (0 or greater).';
                return;
            }

            try {
                const count = SubelementCountRows(ID);
                if (!count) throw Error('Researches has no rows.');

                for (let row = 1; row <= count; row++) {
                    SetSubTypedValue(ID, row, 'DET_Value8', { value });
                }

                close();
            } catch (e) {
                error.textContent = e.message;
                console.error('[Researches] Set margin:', e);
            }
        }

        function keydown(e) {
            if (!popup.isConnected) {
                document.removeEventListener('keydown', keydown, true);
                return;
            }

            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                close();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                apply();
            }
        }

        popup.querySelector('#margin-cancel').onclick = close;
        popup.querySelector('#margin-apply').onclick = apply;
        document.addEventListener('keydown', keydown, true);

        input.focus();
        input.select();
    }

    // Disconnect the previous observer when the rule runs again.
    window[OBS]?.disconnect();

    let scheduled = false;

    const observer = new MutationObserver(() => {
        if (scheduled) return;
        scheduled = true;

        requestAnimationFrame(() => {
            scheduled = false;
            install();

            // If the form changed step or mode,
            // also close a popup that may still be open.
            if (!allowed()) {
                document.getElementById('margin-popup')?.remove();
            }
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    window[OBS] = observer;
    install();
})();
