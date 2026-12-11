# Manuel — Chat POC

Technical assignment / sketch of a proposed product implementation. Intended as a visual demonstration. Live data is not used; responses are mocked against a generated HVAC demo dataset.

Company records as source of truth. Extraction is a first pass. If the store has a gap, Manuel does not invent a setting.

Product analysis, specification and interaction design by me. The UI follows conventions and reuses some scaffold components from my existing projects ([Cogar](https://cogar.ie) and raidio-na-life), with AI-assisted implementation (Cursor) under my direction. Roughly 65/35 human to AI by effort; most of the new code was AI-generated and reviewed by me.

HVAC copy and records are synthetic — a mix of Google, Cursor, and Faker.js. Retrieval times and validation are simulated. No live AI, backend, or auth.

```bash
npm install && npm run dev
```

Phone frame. Same path as the app: **Home** (scan the rating plate or pick a recent unit) → **appliance page** → **Ask Manuel**.

The demo has two layers:

1. **Enrichable chat** — ask, get an approved (or incomplete) answer, then **suggest an edit**, **endorse**, or **continue**. Endorsements and questions count toward engagement.
2. **Field intelligence** — optional social proof on the appliance: tips from other technicians, top/recent questions, engagement, and a Go To. Off by default so the appliance page stays familiar; toggle it on to show the layer.

Each chat is scoped to one unit and lists its example questions. **Continue** moves Gen 2 → Gen 3 → Gen 4 → recovery tip, then loops. **Reset** (in the chat header) returns to Home with fresh data.

## Demo

**Factory charge** — store-first.  
Company record (~48 ms): Gen 2, R-410A, SKU-specific, validated. The card contrasts that with extraction (~3.2 s, unverified). Endorse or continue.

**Superheat** — accuracy is generation-aware retrieval.  
Hits the store immediately (~52 ms). Gen 3 R-454B 12–14°F; Gen 2 tables do not apply.

**TXV** — enrichable gap.  
Extraction comes back incomplete. **Suggest an edit** → canned reply (*Gen 4 uses EXV, not TXV*) → tagged, independently checked, company record updated. That is how the store grows without making the model more opinionated.

**Recovery tip** — peer knowledge, with Field Intelligence as social proof.  
Company field note (Ró Ó Laoire). **Useful** is usefulness, not technical truth. **Endorse** ranks the record for this model and increments the count.

## Assumptions

- The technician is in a tenant (RoCorp) that already has an approved knowledge store.
- The unit is identified (recent unit or rating-plate scan), so lookup is keyed to model, generation, SKU, and refrigerant.
- A validated company record beats generic OEM extraction for this unit.
- A field correction is a proposed record: tagged, independently checked, then written into the store.
- **Endorse** ranks a record for this model; **Useful** is not technical accuracy. Tips from other technicians are field remarks, not approved procedures.
- A production field app would usually be React Native. This POC uses standard React so it is easy to run and review, mimicking what that mobile UI would render.
# manuel-field-intelligence
