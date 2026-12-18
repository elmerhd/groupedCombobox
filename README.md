# Salesforce LWC Grouped Combobox


A reusable **single-select grouped combobox** built with Salesforce Lightning Web Components (LWC) and Salesforce Lightning Design System (SLDS) classes. Display choices under non-selectable group headings while retaining a single selected value.

This README describes the `groupedCombobox.html` and `groupedCombobox.js` implementation shown in this project. The phone selector below is a demonstration of how to consume the component, not a feature built into the combobox itself.


<img width="882" height="386" alt="msedge_3I2KKOhNDa" src="https://github.com/user-attachments/assets/f8db1dba-53c7-4e4b-aa77-04a61286f1f0" />

## Features

- Renders grouped options with visible, non-selectable group headings.
- Supports one selected value at a time.
- Displays a configurable field label, placeholder, and required indicator.
- Highlights the selected option using the `slds-is-selected` class.
- Opens and closes when the control is clicked.
- Closes when a click occurs outside the component.
- Emits a `change` custom event containing the selected value.
- Displays an empty-state message when no groups are supplied.
- Uses SLDS classes and a `lightning-icon` chevron.

> **Important:** This is a custom dropdown, not a drop-in replacement for `lightning-combobox`. Keyboard navigation, robust ARIA behavior, validation methods, and disabled/read-only behavior have **not** been implemented in the supplied code.

## Component location

Place the component files in the standard Salesforce DX LWC directory:

```text
force-app/
  main/
    default/
      lwc/
        groupedCombobox/
          groupedCombobox.html
          groupedCombobox.js
          groupedCombobox.js-meta.xml
```

A `groupedCombobox.css` file is optional. If the template's `bg_color-gray` class is intended to style the group headings, define that class in its CSS; it is not defined in the supplied JavaScript or template.

## Public API

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `groupedValues` | Array | `[]` | Grouped options; passed in markup as `grouped-values`. |
| `value` | String or `null` | `null` | Currently selected option value. |
| `name` | String | `''` | Public property, currently not referenced by the internal template or event payload. |
| `label` | String | `''` | Field label. Hidden when empty. |
| `placeholder` | String | `'--None--'` | Displayed while no value is selected. |
| `required` | Boolean | `false` | Displays an asterisk next to the label; does **not** perform validation. |

### Required data structure

`groupedValues` is an array of groups. Each group has a `groupName` and a `values` array whose entries have `label` and `value` properties:

```js
const groupedValues = [
    {
        groupName: 'Apple',
        values: [
            { label: 'iPhone 16', value: 'iphone_16' },
            { label: 'iPhone 16 Pro', value: 'iphone_16_pro' }
        ]
    },
    {
        groupName: 'Samsung',
        values: [
            { label: 'Galaxy S24', value: 'galaxy_s24' },
            { label: 'Galaxy Z Fold6', value: 'galaxy_z_fold6' }
        ]
    }
];
```

**Data assumptions in the current implementation:**

- Every group should have a `values` array. The component calls `.find()` and `.map()` on that array without checking whether it exists.
- Give each group a unique `groupName` and each option a unique string `value` because the template uses these values as rendering keys.
- Use **string** option values: the click handler reads `event.currentTarget.dataset.value`, which is a string.
- Prefer nonempty option values because the component treats falsy values as no selection.
- When `value` does not match any option, the displayed text falls back to the raw value.

## Basic usage in a parent LWC

**phoneSelector.html**

```html
<template>
    <lightning-card title="Phone Selector">
        <div class="slds-p-around_medium">
            <c-grouped-combobox
                name="phoneModel"
                label="Mobile Phone"
                value={selectedPhone}
                placeholder="-- Select a model --"
                grouped-values={phoneGroups}
                required
                onchange={handlePhoneChange}>
            </c-grouped-combobox>

            <template lwc:if={selectedPhone}>
                <p class="slds-m-top_medium">Selected value: {selectedPhone}</p>
            </template>
        </div>
    </lightning-card>
</template>
```

**phoneSelector.js**

```js
import { LightningElement } from 'lwc';

export default class PhoneSelector extends LightningElement {
    selectedPhone = null;

    phoneGroups = [
        {
            groupName: 'Apple',
            values: [
                { label: 'iPhone 16', value: 'iphone_16' },
                { label: 'iPhone 16 Pro', value: 'iphone_16_pro' },
                { label: 'iPhone 15', value: 'iphone_15' }
            ]
        },
        {
            groupName: 'Samsung',
            values: [
                { label: 'Galaxy S25', value: 'galaxy_s25' },
                { label: 'Galaxy S24', value: 'galaxy_s24' },
                { label: 'Galaxy Z Fold6', value: 'galaxy_z_fold6' }
            ]
        },
        {
            groupName: 'Google',
            values: [
                { label: 'Pixel 9', value: 'pixel_9' },
                { label: 'Pixel 9 Pro', value: 'pixel_9_pro' },
                { label: 'Pixel 8a', value: 'pixel_8a' }
            ]
        },
        {
            groupName: 'OnePlus',
            values: [
                { label: 'OnePlus 13', value: 'oneplus_13' },
                { label: 'OnePlus 12', value: 'oneplus_12' },
                { label: 'OnePlus Nord 4', value: 'oneplus_nord_4' }
            ]
        },
        {
            groupName: 'Motorola',
            values: [
                { label: 'Edge 50 Pro', value: 'motorola_edge_50_pro' },
                { label: 'Razr 50 Ultra', value: 'motorola_razr_50_ultra' }
            ]
        }
    ];

    handlePhoneChange(event) {
        this.selectedPhone = event.detail.value;
    }
}
```

This sample includes five manufacturer headings and 14 model choices. It uses hard-coded demonstration data and does not require Apex.

## Selection event

When a user clicks an option, the component:

1. Reads the selected string from the option's `data-value` attribute.
2. Updates its public `value` property.
3. Closes the dropdown.
4. Dispatches a `CustomEvent('change')` using the following payload:

```js
this.dispatchEvent(new CustomEvent('change', {
    detail: { value: this.value },
    bubbles: true,
    composed: true
}));
```

The **event detail contains only `value`**. If the parent needs the model label or manufacturer, it can look them up in the same `groupedValues` array.

## Dropdown behavior

- Clicking the faux input toggles `isOpen` and the `slds-is-open` CSS class.
- A document-level capture-phase click handler closes the dropdown when the click's composed path does not include the component host.
- The document listener is registered in `connectedCallback()` and removed in `disconnectedCallback()`.
- Choosing an option closes the dropdown and applies `slds-is-selected` to the matching option.
- When the group array is empty, the list displays **“No call outcomes available for this category.”** This text is currently hard-coded for a call-outcome use case, even when the component is reused for phones.
- The `aria-expanded` attribute reflects the current open state.

## Current limitations and improvements to consider

1. **Keyboard accessibility:** There is no keydown handler for Enter, Space, Escape, or arrow-key navigation. Add focus management and keyboard operation before production use.
2. **ARIA relationships:** The template uses a fixed `id="grouped-listbox"` and `aria-controls="grouped-listbox"`. Review ID references and combobox/listbox semantics, especially if multiple instances are rendered.
3. **Required field validation:** `required` only shows an asterisk; there is no `checkValidity()`, `reportValidity()`, or error message implementation.
4. **Empty message:** Replace the hard-coded call-outcome wording with a configurable or generic empty-state message.
5. **Optional CSS:** Provide styles for `.bg_color-gray` and consider a maximum dropdown height for long lists.
6. **Data safety:** Default missing `group.values` to an empty array before calling `.find()` or `.map()`.
7. **Selection edge cases:** Values should be unique, nonempty strings; the current component doesn't support a selectable empty-string value.
8. **Public API:** `name` is exposed but is not currently used in behavior or included in `change.detail`.

## Deployment

Add the child component to a Salesforce DX project and deploy it using your preferred Salesforce deployment workflow. The parent component must reference the child by its LWC tag name, `c-grouped-combobox`.

For a parent component to appear in Lightning App Builder, configure that **parent's** `.js-meta.xml` with `isExposed` and the desired target(s). The child component itself does not need to be exposed if it is used only within another LWC.
