# Changelog
<!-- rman:documented-up-to 3063206ca3f142ba766e6fcd122834eb45fd8a09 -->

## v1.1.0 (2026-12-01)

### ✨ Features

- take the command tag's row count from PostgreJS when it reports one (f60523e)
- require PostgreJS 3.17.0 and pass its rowCount through (517dcae)

### 🧹 Chores

- **deps:** upgrade postgrejs, @types/node and the eslint configs (79e84fd)
- **deps:** upgrade globals to 17.15.0 (2024266)

---

## v1.0.4 (2026-11-27)

### 📚 Documentation

- read the coverage badge from main, not dev (de02e5b)

---

## v1.0.3 (2026-11-27)

### 📚 Documentation

- point the postgrejs note links at .claude/local/ (a7b9f7c)

### 🤖 Continuous Integration

- send coverage to Coveralls from the release, not the test run (d963a6d)

### 🧹 Chores

- keep the session handoff note in .claude/local/ (15e1169)

---

## v1.0.2 (2026-11-26)

### 📚 Documentation

- write the README around the package, not around pg (7d4b72b)

---

## v1.0.1 (2026-11-26)

### 🐛 Bug Fixes

- decode natively by default (f660090)

---

## v1.0.0 (2026-11-26)

### ✨ Features

- add a Knex client that runs on PostgreJS (81ef5b8)

### 🐛 Bug Fixes

- raise the knex peer floor to 3.0.1 (fa330cb)

### 🧹 Chores

- set up the repository to the Panates standard (611b262)

### 💬 General Changes

- Initial commit (fb9eafa)
