/**
 * =============================================================================
 * ConstantMVVM — Model (data + persistence)
 * =============================================================================
 *
 * The MODEL knows nothing about the screen. It just stores and returns records.
 * Here it persists to the browser's localStorage so the whole app runs with
 * zero backend and zero install — perfect for learning the pattern.
 *
 * ┌───────────────────────────────────────────────────────────────────────────┐
 * │ THE SWAP-POINT: this object is the ONLY thing that touches storage. Replace │
 * │ these five methods with `fetch()` calls to a REST/JSON API (for example the │
 * │ PHP API from the sibling ConstantMVC repo) and NOTHING in the ViewModel or  │
 * │ View has to change. That separation is the whole point of MVVM.             │
 * └───────────────────────────────────────────────────────────────────────────┘
 */
const Model = {
    KEY: 'constantmvvm.people',

    /** Return every record (newest first). */
    all() {
        return JSON.parse(localStorage.getItem(this.KEY) || '[]');
    },

    /** Create a record from validated form data. */
    create(data) {
        const list = this.all();
        list.unshift({
            id: this._nextId(list),
            ...this._only(data),
            created_at: this._now(),
        });
        this._persist(list);
    },

    /** Update an existing record by id. */
    update(id, data) {
        const list = this.all().map((row) => (row.id === id ? { ...row, ...this._only(data) } : row));
        this._persist(list);
    },

    /** Delete a record by id. */
    delete(id) {
        this._persist(this.all().filter((row) => row.id !== id));
    },

    /** On first run, drop in a couple of demo rows so the table isn't empty. */
    seedIfEmpty() {
        if (this.all().length > 0) return;
        this._persist([
            { id: 2, first_name: 'Ada',  last_name: 'Lovelace', email: 'ada@example.com',  created_at: this._now() },
            { id: 1, first_name: 'Alan', last_name: 'Turing',   email: 'alan@example.com', created_at: this._now() },
        ]);
    },

    // --- internals ----------------------------------------------------------
    _persist(list) { localStorage.setItem(this.KEY, JSON.stringify(list)); },
    _nextId(list)  { return list.reduce((max, row) => Math.max(max, row.id), 0) + 1; },
    _now()         { return new Date().toISOString().slice(0, 19).replace('T', ' '); },
    // Keep only the Schema fields — a stray form key can never reach storage.
    _only(data) {
        const clean = {};
        Schema.names().forEach((name) => { clean[name] = data[name]; });
        return clean;
    },
};
