"use client";

// "use client" means this component runs in the browser, so it can
// react to clicks and typing. Everything the user interacts with lives here.

import { useState } from "react";
import type { Item, Person, SplitResult } from "@/lib/split";

const TIP_OPTIONS = [0, 10, 12, 15];

const rand = (amount: number) => `R${amount.toFixed(2)}`;
const newId = () => Math.random().toString(36).slice(2, 9);

export default function SplitApp() {
  // State: the data the page remembers while you use it
  const [people, setPeople] = useState<Person[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [tipPercent, setTipPercent] = useState(10);
  const [result, setResult] = useState<SplitResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Form inputs
  const [personName, setPersonName] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemSharedBy, setItemSharedBy] = useState<string[]>([]);

  function addPerson(e: React.FormEvent) {
    e.preventDefault();
    const name = personName.trim();
    if (!name) return;
    const person = { id: newId(), name };
    setPeople([...people, person]);
    setItemSharedBy([...itemSharedBy, person.id]); // tick new people by default
    setPersonName("");
    setResult(null);
  }

  function removePerson(id: string) {
    setPeople(people.filter((p) => p.id !== id));
    setItems(
      items
        .map((item) => ({ ...item, sharedBy: item.sharedBy.filter((p) => p !== id) }))
        .filter((item) => item.sharedBy.length > 0),
    );
    setItemSharedBy(itemSharedBy.filter((p) => p !== id));
    setResult(null);
  }

  function toggleSharedBy(id: string) {
    setItemSharedBy(
      itemSharedBy.includes(id) ? itemSharedBy.filter((p) => p !== id) : [...itemSharedBy, id],
    );
  }

  function addItem(e: React.FormEvent) {
    e.preventDefault();
    const price = Number(itemPrice.replace(",", "."));
    if (!itemName.trim()) return setError("Give the item a name.");
    if (!(price > 0)) return setError("Enter a price above R0.");
    if (itemSharedBy.length === 0) return setError("Tick at least one person who had it.");

    setItems([...items, { id: newId(), name: itemName.trim(), price, sharedBy: itemSharedBy }]);
    setItemName("");
    setItemPrice("");
    setItemSharedBy(people.map((p) => p.id));
    setError(null);
    setResult(null);
  }

  function removeItem(id: string) {
    setItems(items.filter((item) => item.id !== id));
    setResult(null);
  }

  // Sends the bill to our own API (app/api/split/route.ts) and shows the answer
  async function calculate() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/split", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ people, items, tipPercent }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        setResult(null);
      } else {
        setResult(data);
      }
    } catch {
      setError("Couldn't reach the server. Is the app running?");
    } finally {
      setLoading(false);
    }
  }

  async function copySummary() {
    if (!result) return;
    const lines = result.shares.map((s) => `${s.name}: ${rand(s.total)}`);
    const text = `Split It\n${lines.join("\n")}\nTotal: ${rand(result.total)} (incl. ${tipPercent}% tip)`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const runningTotal = items.reduce((sum, item) => sum + item.price, 0);
  const personName_ = (id: string) => people.find((p) => p.id === id)?.name ?? "?";

  return (
    <div className="app">
      {/* Step 1: people */}
      <section className="card">
        <h2>
          <span className="step">1</span> Who&apos;s splitting?
        </h2>
        <form onSubmit={addPerson} className="row">
          <input
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            placeholder="Name, e.g. Thandi"
            aria-label="Person's name"
          />
          <button type="submit">Add</button>
        </form>
        <div className="chips">
          {people.map((p) => (
            <span key={p.id} className="chip">
              {p.name}
              <button onClick={() => removePerson(p.id)} aria-label={`Remove ${p.name}`}>
                ×
              </button>
            </span>
          ))}
          {people.length === 0 && <p className="muted">No one yet. Add at least two people.</p>}
        </div>
      </section>

      {/* Step 2: items */}
      <section className={`card ${people.length === 0 ? "disabled" : ""}`}>
        <h2>
          <span className="step">2</span> What did you have?
        </h2>
        <form onSubmit={addItem}>
          <div className="row">
            <input
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Item, e.g. Large pizza"
              aria-label="Item name"
              disabled={people.length === 0}
            />
            <input
              value={itemPrice}
              onChange={(e) => setItemPrice(e.target.value)}
              placeholder="Price (R)"
              inputMode="decimal"
              aria-label="Price in rand"
              className="price"
              disabled={people.length === 0}
            />
          </div>
          {people.length > 0 && (
            <div className="who">
              <span className="muted">Who had it?</span>
              {people.map((p) => (
                <label key={p.id} className="tick">
                  <input
                    type="checkbox"
                    checked={itemSharedBy.includes(p.id)}
                    onChange={() => toggleSharedBy(p.id)}
                  />
                  {p.name}
                </label>
              ))}
            </div>
          )}
          <button type="submit" disabled={people.length === 0}>
            Add item
          </button>
        </form>

        {items.length > 0 && (
          <ul className="items">
            {items.map((item) => (
              <li key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <span className="muted"> {item.sharedBy.map(personName_).join(", ")}</span>
                </div>
                <div className="item-right">
                  {rand(item.price)}
                  <button className="link" onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name}`}>
                    ×
                  </button>
                </div>
              </li>
            ))}
            <li className="subtotal">
              <span>Subtotal</span>
              <span>{rand(runningTotal)}</span>
            </li>
          </ul>
        )}
      </section>

      {/* Step 3: tip and calculate */}
      <section className={`card ${items.length === 0 ? "disabled" : ""}`}>
        <h2>
          <span className="step">3</span> Add a tip
        </h2>
        <div className="tips">
          {TIP_OPTIONS.map((t) => (
            <button
              key={t}
              className={tipPercent === t ? "tip active" : "tip"}
              onClick={() => {
                setTipPercent(t);
                setResult(null);
              }}
            >
              {t === 0 ? "No tip" : `${t}%`}
            </button>
          ))}
        </div>
        <button className="primary" onClick={calculate} disabled={items.length === 0 || loading}>
          {loading ? "Working it out..." : "Split it"}
        </button>
      </section>

      {error && <p className="error">{error}</p>}

      {/* Results */}
      {result && (
        <section className="card results">
          <h2>Everyone owes</h2>
          {result.shares.map((s) => (
            <div key={s.id} className="share">
              <div className="share-head">
                <strong>{s.name}</strong>
                <strong className="amount">{rand(s.total)}</strong>
              </div>
              <ul className="muted small">
                {s.items.map((it, i) => (
                  <li key={i}>
                    {it.name}: {rand(it.share)}
                  </li>
                ))}
                {s.tip > 0 && <li>Tip: {rand(s.tip)}</li>}
                {s.items.length === 0 && <li>Nothing ordered</li>}
              </ul>
            </div>
          ))}
          <div className="grand">
            <span>
              Bill {rand(result.subtotal)} + tip {rand(result.tip)}
            </span>
            <strong>{rand(result.total)}</strong>
          </div>
          <button onClick={copySummary}>{copied ? "Copied!" : "Copy for the group chat"}</button>
        </section>
      )}
    </div>
  );
}
