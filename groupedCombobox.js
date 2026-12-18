import { LightningElement, api, track } from 'lwc';

/**
 * @description Grouped single-select combobox. Options are supplied as
 * [{ groupName: 'Apple', values: [{ label, value }] }]. Group names render as
 * non-selectable headers.
 * 
 * <c-grouped-combobox
        name="phoneModel"
        label="Mobile Phone"
        value={selectedPhone}
        placeholder="-- Select Phone Model --"
        grouped-values={phoneGroups}
        required
        onchange={handlePhoneChange}>
    </c-grouped-combobox>

 */
export default class GroupedCombobox extends LightningElement {
    @api groupedValues = [];
    @api value = null;
    @api name = '';
    @api label = '';
    @api placeholder = '--None--';
    @api required = false;

    @track isOpen = false;
    documentClickHandler;

    connectedCallback() {
        this.documentClickHandler = this.handleDocumentClick.bind(this);
        // Capture phase: lightning base components stop click propagation, so a bubble-phase listener never sees clicks elsewhere.
        document.addEventListener('click', this.documentClickHandler, true);
    }

    disconnectedCallback() {
        document.removeEventListener('click', this.documentClickHandler, true);
    }

    handleDocumentClick(event) {
        if (!event.composedPath().includes(this.template.host)) {
            this.isOpen = false;
        }
    }

    get selectedLabel() {
        for (const group of this.groupedValues || []) {
            const found = group.values.find(item => item.value === this.value);
            if (found) {
                return found.label;
            }
        }
        return this.value;
    }

    get hasSelection() {
        return !!this.value;
    }

    get displayText() {
        return this.hasSelection ? this.selectedLabel : this.placeholder;
    }

    get comboboxClass() {
        return this.isOpen
            ? 'slds-combobox slds-dropdown-trigger slds-dropdown-trigger_click slds-is-open'
            : 'slds-combobox slds-dropdown-trigger slds-dropdown-trigger_click';
    }

    get ariaExpanded() {
        return this.isOpen ? 'true' : 'false';
    }

    get isEmpty() {
        return !(this.groupedValues && this.groupedValues.length);
    }

    get displayGroups() {
        return (this.groupedValues || []).map(group => ({
            groupName: group.groupName,
            values: group.values.map(item => {
                const selected = item.value === this.value;
                return {
                    ...item,
                    optionClass: selected
                        ? 'slds-listbox__option slds-listbox__option_plain slds-media slds-media_small slds-is-selected'
                        : 'slds-listbox__option slds-listbox__option_plain slds-media slds-media_small',
                    ariaSelected: selected ? 'true' : 'false'
                };
            })
        }));
    }

    toggleDropdown() {
        this.isOpen = !this.isOpen;
    }

    handleOptionClick(event) {
        this.value = event.currentTarget.dataset.value;
        this.isOpen = false;
        this.dispatchEvent(new CustomEvent('change', {
            detail: { value: this.value },
            bubbles: true,
            composed: true
        }));
    }
}