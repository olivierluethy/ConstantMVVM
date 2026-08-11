/**
 * =============================================================================
 * ConstantMVVM — ViewModel (the "VM" that makes this MVVM, not MVC)
 * =============================================================================
 *
 * The ViewModel is the bridge between the View and the Model. It holds the
 * screen's STATE (the list, the form being edited, validation errors, which
 * modal is open) and exposes COMMANDS (save, edit, delete) for the View to call.
 *
 * The key idea — and the biggest difference from MVC's Controller:
 *   • The ViewModel has NO reference to the DOM. It never selects an element,
 *     never sets innerHTML. It only changes plain data.
 *   • Vue's reactivity is the BINDER: when this data changes, the View re-renders
 *     itself automatically; when the user types, the bound data updates itself.
 *     That two-way link (see `v-model` in index.html) is what "MVVM" means.
 *
 * Compare: an MVC Controller receives a whole request, talks to the Model, then
 * picks and renders a View. Here, nothing is "rendered" by hand — the View is
 * always a live reflection of this state.
 */
const { createApp } = Vue;

// Make sure there is something to look at on first load.
Model.seedIfEmpty();

createApp({
    data() {
        return {
            // --- data driven by the single source of truth (Schema) ---
            fields: Schema.fields,
            names: Schema.names(),

            // --- screen state ---
            people: Model.all(),   // the list shown in the table
            form: Schema.blank(),  // the record currently being added/edited
            errors: {},            // validation messages, keyed by field
            editingId: null,       // null = adding, an id = editing
            showForm: false,       // is the add/edit modal open?
            pendingDelete: null,   // the person awaiting delete confirmation
            flash: '',             // one-line success notice
        };
    },

    computed: {
        // Computed values are cached and re-evaluate only when their inputs
        // change — the View can use them freely without extra work.
        count() { return this.people.length; },
        isEditing() { return this.editingId !== null; },
    },

    methods: {
        // --- commands the View calls (via @click) ---------------------------
        openAdd() {
            this.form = Schema.blank();
            this.errors = {};
            this.editingId = null;
            this.showForm = true;
        },

        openEdit(person) {
            this.form = { ...person }; // a copy, so typing doesn't mutate the row live
            this.errors = {};
            this.editingId = person.id;
            this.showForm = true;
        },

        closeForm() { this.showForm = false; },

        save() {
            if (!this.validate()) return; // errors are now reactive → the View shows them
            if (this.isEditing) {
                Model.update(this.editingId, this.form);
                this.notify('Person updated.');
            } else {
                Model.create(this.form);
                this.notify('Person added.');
            }
            this.people = Model.all(); // pull the fresh list; the table re-renders itself
            this.showForm = false;
        },

        askDelete(person) { this.pendingDelete = person; },

        confirmDelete() {
            Model.delete(this.pendingDelete.id);
            this.people = Model.all();
            this.pendingDelete = null;
            this.notify('Person deleted.');
        },

        // --- validation: presentation logic lives in the ViewModel ----------
        // Driven entirely by the Schema rules, so it never repeats field names.
        validate() {
            const errors = {};
            for (const name of this.names) {
                const rule = this.fields[name];
                const value = (this.form[name] ?? '').toString().trim();

                if (rule.required && value === '') {
                    errors[name] = `${rule.label} is required.`;
                } else if (rule.max && value.length > rule.max) {
                    errors[name] = `${rule.label} must be at most ${rule.max} characters.`;
                } else if (rule.input === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    errors[name] = `Please enter a valid ${rule.label}.`;
                }
            }
            this.errors = errors;
            return Object.keys(errors).length === 0;
        },

        notify(message) {
            this.flash = message;
            setTimeout(() => { this.flash = ''; }, 2500);
        },

        // A human label for a record, built from the Schema fields (no column
        // name hardcoded — a rename in schema.js stays a single edit).
        label(person) {
            return this.names.map((name) => person[name]).join(' ').trim();
        },
    },
}).mount('#app');
