# MVC vs MVVM — a side-by-side guide

Both patterns split an app into a **Model** (the data), a **View** (the screen),
and a **middle layer** that connects them. The difference is *what that middle
layer is* and *how the View is kept up to date*.

- **MVC** — the middle layer is a **Controller**. It receives an action, updates
  the Model, then picks a View and renders it. The View is "dumb" and rebuilt
  each time.
- **MVVM** — the middle layer is a **ViewModel**. It holds the screen's live
  state and commands. A **Binder** keeps the View and the ViewModel in sync
  automatically, in **both directions**.

> **One sentence:** MVC *renders* the View after each action; MVVM *binds* the
> View so it updates itself.

---

## 1. How a user action flows

### MVC — the Controller is the hub

The user acts on the Controller (via a request/route). The View is a template the
Controller fills in and returns. Nothing on screen changes until a new render.

```mermaid
flowchart LR
    U(("User")) -->|1 - request an action| C["Controller"]
    C -->|2 - update / query| M[("Model / DB")]
    M -->|3 - return data| C
    C -->|4 - choose and fill| V["View - template"]
    V -->|5 - rendered HTML| U
```

### MVVM — the View binds to the ViewModel

The user acts on the View. The View is bound to the ViewModel, so values flow
**both ways**. The ViewModel never reaches into the View — it just changes data,
and the Binder reflects it on screen.

```mermaid
flowchart LR
    U(("User")) -->|clicks / types| V["View - data-bound template"]
    V <-->|two-way binding via the Binder| VM["ViewModel - reactive state + commands"]
    VM -->|calls| M[("Model / Store")]
    M -->|data + change notifications| VM
```

**The key visual difference:** in MVC the arrows form a **one-way loop** that
restarts on every action. In MVVM there is a **two-way link** (`<-->`) between
View and ViewModel that stays live the whole time.

---

## 2. The same task, step by step: "Add a person"

### In MVC (ConstantMVC)

```mermaid
sequenceDiagram
    actor User
    participant View as View (HTML form)
    participant Controller
    participant Model as Model / DB
    User->>View: fill in the form
    User->>View: click "Save"
    View->>Controller: POST /create  (a whole-page request)
    Controller->>Controller: validate input
    Controller->>Model: INSERT record
    Model-->>Controller: ok
    Controller-->>View: redirect + re-render the page
    View-->>User: a brand-new page loads
```

Typing does nothing on its own. The work happens in one round-trip, and the
result is a **fresh page**.

### In MVVM (ConstantMVVM)

```mermaid
sequenceDiagram
    actor User
    participant View as View (bound template)
    participant VM as ViewModel (reactive)
    participant Model as Model / Store
    User->>View: type in a field
    View-->>VM: binding syncs the value instantly
    User->>View: click "Save"
    View->>VM: save() command
    VM->>VM: validate() — errors become reactive state
    VM->>Model: add the record
    Model-->>VM: updated list
    VM-->>View: the view re-renders itself (no reload)
```

Every keystroke is already in the ViewModel. Validation errors appear the instant
they exist, because they are just state the View is bound to. Nothing reloads.

---

## 3. The biggest differences

| # | Dimension | MVC | MVVM |
| --- | --- | --- | --- |
| 1 | **Middle layer** | Controller — coordinates one action at a time | ViewModel — holds continuous, live state |
| 2 | **Data binding** | None. You read/write the DOM by hand | **Two-way & automatic** (the defining feature) |
| 3 | **View updates** | Re-rendered per request/action | Re-renders itself when state changes |
| 4 | **Direction of knowledge** | Controller knows the View and renders it | ViewModel does **not** know the View at all |
| 5 | **Where a keystroke goes** | Nowhere until submit | Straight into ViewModel state |
| 6 | **Typical runtime** | Server (classic web), or client | Client, with a reactive UI framework |
| 7 | **Glue code** | Lots ("get value → change → set value → redraw") | Little — the Binder does it |
| 8 | **Testability of logic** | Often needs the web/HTTP layer | ViewModel is plain data + methods; test alone |

### Why "the ViewModel doesn't know the View" matters

In MVC the Controller explicitly renders a specific View — the two are coupled.
In MVVM the ViewModel only exposes **data and commands**; the View decides how to
display them. You could bind a second, totally different View to the same
ViewModel and it would just work. That loose coupling is what makes ViewModels so
easy to test and reuse.

```mermaid
flowchart TB
    subgraph MVC["MVC — coupled"]
        direction LR
        C2["Controller"] -->|renders a specific| V2["View"]
    end
    subgraph MVVM["MVVM — decoupled by the Binder"]
        direction LR
        V3["View"] <-->|binds to| VM3["ViewModel"]
        VM3 -.->|has no reference to the View| V3
    end
```

---

## 4. What MVVM is *better* for — and why

**Rich, stateful, interactive UIs.** The more the screen has to react live —
forms that validate as you type, filters and search, dashboards, wizards,
drag-and-drop, anything that updates without a page reload — the more MVVM pays
off. Reasons:

- **Two-way binding removes glue code.** You stop writing "read the input, mutate
  it, write it back, re-render." You change data; the UI follows. Fewer lines,
  fewer bugs.
- **A single source of UI truth.** The ViewModel *is* the state of the screen. No
  risk of the DOM and your variables drifting apart.
- **Testable business/presentation logic.** Because the ViewModel never touches
  the DOM, you can test "does saving an invalid email produce an error?" with
  plain function calls — no browser needed.
- **Designer / developer split.** The View is just markup with bindings, so it
  can be reworked visually without disturbing the logic in the ViewModel.

## 5. What MVC is *better* for — and why

- **Content-first, page-based apps** (blogs, docs, marketing, checkout, admin
  CRUD): each screen is a clean server render. Simpler mental model, less
  JavaScript.
- **First-load performance & SEO**: the server sends finished HTML, so there's
  nothing to boot before content appears — great for crawlers and slow devices.
- **Smaller footprint**: no front-end framework required.

MVVM's power (a live client-side ViewModel) is exactly the cost you *don't* want
to pay for a mostly-static, page-per-action app.

> **Rule of thumb:** *page of content → MVC. Live, interactive workspace → MVVM.*
> Many real products use **both**: MVC/SSR for the shell and content, MVVM-style
> reactive islands for the interactive parts.

---

## 6. How these two repos map to the theory

| Concept | ConstantMVC | ConstantMVVM |
| --- | --- | --- |
| Model | `app/Models/Person.php` + MySQL | `app/model.js` + localStorage |
| Single source of truth | `config/Schema.php` | `app/schema.js` |
| Middle layer | `app/Controllers/PersonController.php` (Controller) | `app/viewmodel.js` (ViewModel) |
| View | `app/Views/*.php` (server-rendered) | `index.html` (data-bound) |
| Binder | — (none; manual) | Vue 3 reactivity |
| A create | `POST /create` → redirect → re-render | `save()` → state change → auto re-render |

Same feature, same look, same "single source of truth" idea — only the pattern
differs. Open both side by side and the distinction stops being abstract.
