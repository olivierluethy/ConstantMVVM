<p align="center">
  <img src="assets/logo.svg" alt="ConstantMVVM" width="72" height="72">
</p>

<h1 align="center">ConstantMVVM</h1>

<p align="center">
  The same tiny CRUD console as <a href="https://github.com/olivierluethy/ConstantMVC">ConstantMVC</a> —
  but built with the <strong>MVVM</strong> pattern, so you can see exactly how MVVM
  differs from MVC, what it's better at, and why.
</p>

---

## Table of Contents

1. [What this is](#what-this-is)
2. [Quick start](#quick-start)
3. [The MVVM layers](#the-mvvm-layers)
4. [MVVM vs MVC — the short version](#mvvm-vs-mvc--the-short-version)
5. [When MVVM is the better choice (and when it isn't)](#when-mvvm-is-the-better-choice-and-when-it-isnt)
6. [Project structure](#project-structure)
7. [How to extend it](#how-to-extend-it)

> 📊 **Want the full picture with diagrams?** See **[MVC-vs-MVVM.md](MVC-vs-MVVM.md)** —
> a side-by-side comparison with mermaid diagrams of both flows.

## What this is

A small, dark, Tailwind-styled **People CRUD** app (add / edit / delete) that
runs with **zero build and zero backend**. It is a teaching sibling to
ConstantMVC: same feature, same look, deliberately the *same demo* — so the only
thing that changed is the **architecture pattern**, which makes the differences
easy to see.

- **ConstantMVC** — PHP renders HTML on the server. A *Controller* coordinates
  each request.
- **ConstantMVVM** — the browser holds a reactive *ViewModel* (built with Vue 3).
  The View is **bound** to it, so the screen and the data update each other
  automatically.

## Quick start

You need only a static web server (the app is HTML + JavaScript). Any of these
works the same on macOS, Windows and Ubuntu:

```sh
# clone
git clone <your-repository-url> constantmvvm
cd constantmvvm

# serve (pick one)
php -S localhost:8000          # if you have PHP
python3 -m http.server 8000    # if you have Python
npx serve                      # if you have Node
```

Then open **http://localhost:8000**. Data is stored in your browser
(`localStorage`), so there's no database to install. Two demo rows are seeded on
first run.

> The Tailwind and Vue libraries load from a CDN, so you need an internet
> connection the first time — exactly like ConstantMVC.

## The MVVM layers

MVVM splits the app into three parts plus a **Binder** that keeps two of them in
sync:

```mermaid
flowchart LR
    User(("User"))
    View["View<br/>index.html<br/>(bindings only, no logic)"]
    VM["ViewModel<br/>app/viewmodel.js<br/>(reactive state + commands)"]
    Model["Model<br/>app/schema.js + app/model.js<br/>(data, rules, persistence)"]

    User -->|clicks / types| View
    View <-->|two-way data binding| VM
    VM -->|reads / writes| Model
    Model -->|returns data| VM
    Binder{{"Binder — Vue reactivity"}} -.->|syncs| View
    Binder -.->|syncs| VM
```

| Layer | File | Responsibility | Never does |
| --- | --- | --- | --- |
| **View** | `index.html` | Show state, forward gestures — all via bindings | Business logic, DOM juggling, data access |
| **ViewModel** | `app/viewmodel.js` | Hold screen state, expose commands, validate | Touch the DOM directly |
| **Model** | `app/model.js`, `app/schema.js` | Store data + the single source of truth for fields/rules | Know anything about the screen |
| **Binder** | *Vue's reactivity* | Sync View ⇄ ViewModel automatically | — |

The **two-way binding** (`v-model` in the View) is the heart of MVVM: type in a
field and the ViewModel's data updates itself; change the data and the field
updates itself. No `getElementById`, no manual re-rendering.

## MVVM vs MVC — the short version

| | **MVC** (ConstantMVC) | **MVVM** (ConstantMVVM) |
| --- | --- | --- |
| Middle layer | **Controller** — handles a request | **ViewModel** — holds live state |
| View is… | a template rendered **once per request** | **bound** and always live |
| Data binding | none (manual) | **two-way, automatic** |
| Who talks to the View | the Controller renders it | nobody — it binds itself |
| Typical home | server-rendered web apps | rich, interactive UIs / SPAs |
| A keystroke | does nothing until you submit | updates state **instantly** |
| Testing the logic | often needs the web layer | ViewModel is plain data — test in isolation |

👉 The full explanation, with request-flow and sequence diagrams for both, is in
**[MVC-vs-MVVM.md](MVC-vs-MVVM.md)**.

## When MVVM is the better choice (and when it isn't)

**Reach for MVVM when the UI is rich and interactive** — lots of live state that
must stay in sync: forms that validate as you type, filters, dashboards, drag &
drop, anything that updates without a page reload. The two-way binding removes a
whole category of "read the value out, change it, write it back, re-render"
glue code, and the ViewModel is easy to unit-test because it's just data and
methods with no DOM.

**Stick with MVC when the app is mostly pages of content** — blogs, docs,
checkout flows, admin panels — where each screen is a fresh server render.
MVC is simpler, needs less JavaScript, and is friendlier to SEO and first-load
performance.

Neither is "better" outright — they optimise for different problems. See the
comparison doc for the detailed trade-offs.

## Project structure

```
constantmvvm/
├── index.html              THE VIEW — a data-bound Vue template (no logic)
├── app/
│   ├── schema.js           MODEL — single source of truth: fields + rules
│   ├── model.js            MODEL — persistence (localStorage; swappable for an API)
│   └── viewmodel.js        VIEWMODEL — reactive state, commands, validation
├── assets/logo.svg         Original ConstantMVVM logo (two-way-arrow mark)
├── README.md               You are here
└── MVC-vs-MVVM.md          Deep comparison with mermaid diagrams
```

## How to extend it

- **Change the data** — edit `app/schema.js` (labels, fields, validation). The
  View's form and table and the ViewModel's validation all follow, because they
  read the schema. One edit, everywhere.
- **Use a real backend** — `app/model.js` is the *only* file that touches
  storage. Swap its five methods for `fetch()` calls to a JSON API (for example
  the PHP API pattern in ConstantMVC) and the View and ViewModel don't change.
  That clean seam is exactly what MVVM is designed to give you.
