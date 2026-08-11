/**
 * =============================================================================
 * ConstantMVVM — Schema (part of the MODEL)
 * =============================================================================
 *
 * SINGLE SOURCE OF TRUTH: the entity's fields, labels and validation rules are
 * defined here, once. The ViewModel reads these rules to validate, and the View
 * loops over them to render its inputs and table columns — so a field rename is
 * a one-line change here and nowhere else. (Same idea as ConstantMVC's
 * config/Schema.php — kept identical on purpose so the two repos compare cleanly.)
 */
const Schema = {
    entity: 'person',

    // label  → shown in the form and as the table header
    // input  → HTML input type used by the View
    // required / max → validation rules used by the ViewModel
    fields: {
        first_name: { label: 'First name', input: 'text',  required: true, max: 255 },
        last_name:  { label: 'Last name',  input: 'text',  required: true, max: 255 },
        email:      { label: 'Email',      input: 'email', required: true, max: 100 },
    },

    /** ['first_name', 'last_name', 'email'] */
    names() {
        return Object.keys(this.fields);
    },

    /** An empty record, e.g. { first_name: '', last_name: '', email: '' } */
    blank() {
        const record = {};
        this.names().forEach((name) => { record[name] = ''; });
        return record;
    },
};
