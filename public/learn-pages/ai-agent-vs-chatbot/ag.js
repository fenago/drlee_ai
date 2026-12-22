// Shared by this lesson's live visuals: the step player, the pretend agent, and the styles.
// Blue is the goal, purple is the model thinking, orange is a tool it uses, green is what comes back.
window.AG ??= (() => {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // Back, Next step, Play it all, Start over. Nothing moves until the reader presses something.
  function player(box, n, wait, draw) {
    const bar = el("div", "ctl"), mk = (t) => { const x = el("button", "", t); x.type = "button"; bar.append(x); return x; };
    const fwd = mk("Next step"), back = mk("Back"), auto = mk("Play it all"), again = mk("Start over"), at = el("span", "count"); fwd.classList.add("main"); bar.append(at); box.querySelector(".player").append(bar);
    let i = 0, timer = null;
    const label = () => { auto.textContent = timer ? "Pause" : "Play it all"; fwd.disabled = i >= n - 1; back.disabled = i <= 0; at.textContent = `Step ${i + 1} of ${n}`; };
    const halt = () => { clearTimeout(timer); timer = null; };
    const show = (k) => { i = Math.max(0, Math.min(n - 1, k)); draw(i); if (i >= n - 1) halt(); label(); };
    const tick = () => { timer = setTimeout(() => { show(i + 1); if (i < n - 1) tick(); }, wait(i)); };
    auto.onclick = () => { if (timer) { halt(); return label(); } if (i >= n - 1) show(0); tick(); label(); };
    fwd.onclick = () => { halt(); show(i + 1); }; back.onclick = () => { halt(); show(i - 1); }; again.onclick = () => { halt(); show(0); };
    show(0);
  }

  // The same pretend model as the Python in this lesson, with a few more tools.
  // world: { free: {Friday, Saturday, Sunday}, tools: Set, invite: bool, brake: bool, said: {key: true|false} }
  // Returns the turns it took and how it ended. It stops at the first question it needs you to answer.
  const DAYS = ["Friday", "Saturday", "Sunday"];
  function run(w) {
    const turns = [], notes = [];
    let free = null, booked = false, invited = false;
    const has = (t) => w.tools.has(t);
    const end = (kind, text) => ({ turns, end: { kind, text }, notes });
    for (let k = 0; k < 8; k++) {
      if (!has("check_calendar")) return end("talk", "I can't see your calendar, so I can't tell which evening to book. Here's what you could do: check which evening this weekend you're free, call the restaurant, book a table for two" + (w.invite ? ", then text Sam the time." : ".") + " Good luck!");
      if (!free) {
        const day = DAYS.find((d) => !notes.some((n) => n.startsWith(d)));
        if (!day) return end("stuck", "None of your evenings are free this weekend. I'll stop here and tell you, rather than book a table you can't get to.");
        const got = `${day} 7pm is ${w.free[day] ? "free" : "busy"}`;
        turns.push({ think: notes.length ? `${notes[notes.length - 1].split(" ")[0]} is busy, so I'll try ${day}.` : "First I need to know when you're free. I'll start with Friday.", tool: "check_calendar", input: day, got });
        notes.push(got); if (w.free[day]) free = day; continue;
      }
      const when = `${free} 7pm`;
      if (!booked) {
        if (!has("book_table")) return end("half", `${when} is free, but I have no way to book a table. Call the restaurant and ask for ${when}, for two.`);
        if (w.brake) { const key = "book " + when; if (!(key in w.said)) return { ...end("ask", `May I book a table for 2, ${when}?`), key }; if (!w.said[key]) return end("stuck", `You said no, so I didn't book anything. Nothing was spent.`); }
        const got = `Booked a table for 2, ${when}`;
        turns.push({ think: `${when} is free. Next, book the table.`, tool: "book_table", input: when, got }); notes.push(got); booked = true; continue;
      }
      if (w.invite && !invited) {
        if (!has("send_message")) return end("half", `I booked ${when}, but I can't send messages. You'll need to tell Sam yourself.`);
        if (w.brake) { const key = "send " + when; if (!(key in w.said)) return { ...end("ask", `May I text Sam: "Dinner ${when}?"`), key }; if (!w.said[key]) return end("half", `The table is booked for ${when}. You said no to the message, so Sam hasn't heard yet.`); }
        const got = `Sent to Sam: "Dinner ${when}?"`;
        turns.push({ think: "The table is booked. Now tell Sam.", tool: "send_message", input: `Sam: Dinner ${when}?`, got }); notes.push(got); invited = true; continue;
      }
      return end("done", `All set: a table for 2, ${when}` + (w.invite ? ", and Sam has the time." : "."));
    }
    return end("stuck", "I went round 8 times without finishing, so I stopped.");
  }

  document.head.append(Object.assign(el("style"), { textContent: `
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}.ctl button,.agbtn{font:650 16px Inter,sans-serif;min-height:46px;padding:0 18px;border-radius:12px;border:1.5px solid #14305f;background:#fff;color:#14305f;cursor:pointer}.ctl button.main,.agbtn.main{background:#f07f1b;border-color:#f07f1b;color:#16233a}.ctl button:disabled,.agbtn:disabled{opacity:.4;cursor:default}.ctl .count{font:650 16px Inter,sans-serif;color:#4d5b70;margin-left:4px}.agbtn[aria-pressed=true]{background:#14305f;color:#fff}
.goal{border:3px solid #1b57b8;background:#eef3fb;color:#1b57b8;border-radius:12px;padding:10px 14px;font:750 17px/1.4 Inter,sans-serif}
.tl{display:inline-block;border:2px solid #f07f1b;background:#fff0de;color:#b4560a;border-radius:9px;padding:4px 9px;font:700 15px/1.3 ui-monospace,Menlo,monospace;overflow-wrap:anywhere}
.turn3{display:grid;gap:6px;background:#f7f9fc;border-radius:14px;padding:12px 14px;margin:10px 0}.turn3 p{margin:0!important;font:16px/1.45 Inter,sans-serif!important}.turn3 .k{display:inline-block;min-width:54px;font:800 14px Inter,sans-serif;text-transform:uppercase;letter-spacing:.03em;margin-right:6px}.k.th{color:#6b3fa0}.k.ac{color:#b4560a}.k.lo{color:#17703f}.turn3 h4{font:800 15px Inter,sans-serif;color:#4d5b70;margin:0}
.fin{border-radius:14px;padding:14px 16px;margin-top:12px;font:650 17px/1.45 Inter,sans-serif}.fin.done{background:#e4f5ea;border:3px solid #17703f;color:#11552f}.fin.talk,.fin.stuck,.fin.half{background:#eef1f6;border:3px solid #9aa7ba;color:#16233a}.fin.ask{background:#fff3e4;border:3px solid #f07f1b;color:#16233a}.fin b{display:block;font:800 14px Inter,sans-serif;text-transform:uppercase;letter-spacing:.03em;margin-bottom:4px}
` }));
  return { el, esc, player, run, DAYS };
})();
