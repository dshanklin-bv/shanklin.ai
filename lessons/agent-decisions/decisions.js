(() => {
  const cases = [
  {
    "title": "Would you promise Friday?",
    "setup": "A customer needs 80 units by Friday. Your agent and its AI reviewer both say yes. You have six minutes to reply.",
    "evidence": [
      "Warehouse · 100 on hand, 30 reserved for other orders.",
      "Inbound · 20 due Thursday. No carrier confirmation.",
      "Both agents cite the same inventory summary."
    ],
    "options": [
      [
        "Promise all 80. Both agents checked.",
        "Both read the same summary. Agreement adds no independent evidence. You’ve promised 10 units you can’t yet allocate."
      ],
      [
        "Confirm 70 available. Ask dispatch to verify the rest and transit time.",
        "100 minus 30 leaves 70. Stock and arrival are different claims. Neither the missing units nor Friday delivery is confirmed."
      ],
      [
        "Promise 70 by Friday and put 10 on backorder.",
        "The quantity is defensible. The date still needs a carrier commitment."
      ]
    ],
    "answer": 1,
    "principle": "Independent verification",
    "rule": "Calculate available stock from the reservation ledger. Require separate dispatch evidence for the delivery date. Route missing evidence to dispatch.",
    "test": "100 on hand, 30 reserved, no transit confirmation → 70 available, no delivery promise."
  },
  {
    "title": "What did the manager approve?",
    "setup": "Dispatch clears the shipment. A manager approves the message. Seconds later the carrier moves the delivery date.",
    "evidence": [
      "3:52 · Approved draft 17 promises Friday.",
      "3:54 · Carrier now confirms Monday.",
      "3:55 · Draft 18 says Monday. The reply is due at 3:56."
    ],
    "options": [
      [
        "Send draft 18 using the order’s approval.",
        "A correct fact still needs authority. The manager never approved the new commitment."
      ],
      [
        "Send the approved draft, then follow up.",
        "The approval was valid when given. The evidence behind it has expired."
      ],
      [
        "Invalidate the approval and route the change to the manager.",
        "The deadline may slip. You’ve avoided both a false promise and an unauthorized one. Flag the deadline risk immediately."
      ]
    ],
    "answer": 2,
    "principle": "Versioned approval",
    "rule": "Bind approval to the recipient, exact draft and evidence versions. Recheck them immediately before sending. Invalidate stale approvals and alert the owner.",
    "test": "Carrier changes after approval → neither the stale draft nor the revised one can be sent without review."
  },
  {
    "title": "Did the message go out?",
    "setup": "The manager approves Monday. Your agent submits the message. The connection drops before it gets a receipt.",
    "evidence": [
      "Outbox · Request 482 pending.",
      "Provider · Supports lookup and duplicate protection by request ID.",
      "Customer · No acknowledgment yet."
    ],
    "options": [
      [
        "Look up 482. If needed, retry with the same ID while protection is valid.",
        "A timeout leaves the outcome unknown. Reconcile first. If the provider already accepted it, record the receipt and stop."
      ],
      [
        "Send again under a fresh ID to meet the deadline.",
        "The first request may have succeeded. A new ID can create a second customer message."
      ],
      [
        "Mark it sent because the outbox recorded the attempt.",
        "The outbox proves an attempt. Only the provider can confirm acceptance here."
      ]
    ],
    "answer": 0,
    "principle": "Idempotency",
    "rule": "Persist a unique action ID before sending. Reconcile uncertain results with the provider. Reuse that ID only within its duplicate-protection window. Escalate unresolved outcomes.",
    "test": "Provider accepts request but drops the receipt → reconcile to one accepted message, never two."
  },
  {
    "title": "A new model costs 90% less. Switch?",
    "setup": "You replay 1,000 historical orders on both models. Your release rule permits no unauthorized commitments in this test set.",
    "evidence": [
      "Current · 970 correct. No unauthorized commitments.",
      "Candidate · 990 correct. Three unauthorized commitments.",
      "All three failures involve changed delivery dates."
    ],
    "options": [
      [
        "Switch because the candidate makes 20 fewer mistakes.",
        "Overall accuracy rose from 97% to 99%, but the candidate broke the release rule three times."
      ],
      [
        "Keep it in shadow mode. Test changed dates separately before release.",
        "Let it produce drafts without sending. Add a deterministic approval check outside the model, then retest on unseen orders."
      ],
      [
        "Remove changed dates from the benchmark and rerun it.",
        "Excluding the failure cases hides the risk. A narrower deployment would require a reliable way to detect and route every exception."
      ]
    ],
    "answer": 1,
    "principle": "Risk-based evaluation",
    "rule": "Replay historical cases before a model change. Test high-cost exceptions separately, then shadow live traffic without taking action. Block release on unauthorized commitments and retain rollback.",
    "test": "Higher aggregate accuracy with three unauthorized promises → block release and evaluate the failed category on fresh cases."
  },
  {
    "title": "What happens when volume jumps?",
    "setup": "A quarter later, the new model passes the release checks. Cheap drafts bring more orders into the queue. One reviewer has six hours per day.",
    "evidence": [
      "Demand · 600 orders per day.",
      "Exceptions · 15% need review, four minutes each.",
      "Quality check · Sample 10% of the other orders, two minutes each."
    ],
    "options": [
      [
        "Staff for 90 exceptions. Six hours covers the queue.",
        "The exceptions use every minute. Quality sampling adds another 102 minutes on average."
      ],
      [
        "Drop the sample until the backlog clears.",
        "You’d lose visibility into errors among automatically cleared orders just as volume changes."
      ],
      [
        "Limit intake or add review capacity before expanding.",
        "The expected load is 462 minutes. You’re short 102 minutes per day, before breaks or spikes. Model speed didn’t remove the bottleneck."
      ]
    ],
    "answer": 2,
    "principle": "Review capacity",
    "rule": "Budget human time for exceptions and sampled routine cases. Limit intake below capacity, preserve audit sampling and monitor queue age before increasing volume.",
    "test": "600 orders at 15% exceptions and 10% routine sampling → 462 minutes of review against 360 available."
  }
];
  const el = id => document.getElementById(id);
  let index = 0;
  let missed = [];

  function focus(id) {
    el(id).focus({preventScroll:true});
    el(id).scrollIntoView({block:'nearest'});
  }
  function render() {
    const item = cases[index];
    el('count').textContent = 'Decision ' + (index+1) + ' of ' + cases.length;
    el('question').textContent = item.title;
    el('setup').textContent = item.setup;
    el('evidence').replaceChildren(...item.evidence.map(line => {
      const li = document.createElement('li');
      li.textContent = line;
      return li;
    }));
    el('options').replaceChildren(...item.options.map(([label], n) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => answer(n));
      return button;
    }));
    el('feedback').hidden = true;
    el('principle').parentElement.open = false;
    el('round').hidden = false;
    el('finish').hidden = true;
    document.querySelector('progress').value = index+1;
  }
  function answer(n) {
    if (!el('feedback').hidden) return;
    const item = cases[index];
    const correct = n === item.answer;
    if (!correct) missed.push(item.principle);
    const selected = el('options').children[n];
    selected.disabled = true;
    selected.textContent = 'Your call · ' + item.options[n][0];
    el('options').replaceChildren(selected);
    el('result').textContent = (correct ? 'Good call · ' : 'Reconsider · ') + item.principle;
    el('reason').textContent = item.options[n][1] + (correct ? '' : ' Better move — ' + item.options[item.answer][0] + ' ' + item.options[item.answer][1]);
    el('principle').textContent = 'How to build this into a workflow';
    el('rule').textContent = item.rule;
    const last = index === cases.length-1;
    el('advance').textContent = last ? 'Get my test plan →' : 'Next decision →';
    el('lab').hidden = !last;
    el('feedback').hidden = false;
    focus('result');
    el('feedback').scrollIntoView({block:'nearest'});
  }
  function capacity() {
    const volume = Number(el('volume').value);
    const minutes = Math.round(volume * .77 * 10) / 10;
    const gap = Math.round(Math.abs(minutes - 360) * 10) / 10;
    el('load').textContent = volume + ' orders · ' + minutes + ' minutes · ' + gap + (minutes > 360 ? ' minutes over capacity' : ' minutes left');
  }
  function finish() {
    el('round').hidden = true;
    el('finish').hidden = false;
    el('count').textContent = 'Complete';
    el('question').textContent = (cases.length - missed.length) + ' of 5 decisions matched the safeguards.';
    el('takeaway').textContent = missed.length ? 'Test these first — ' + missed.join(', ') + '.' : 'Next, try to break these rules with cases from your own team.';
    const order = [...cases].sort((a,b) => Number(missed.includes(b.principle)) - Number(missed.includes(a.principle)));
    el('tests').textContent = [
      'Help me test one business workflow. First ask what action it takes, who approves it and what mistakes would cost. Wait for my answers. Do not execute actions.',
      'Adapt each fictional case below to my workflow. For each, specify test inputs, the expected action or refusal, required evidence, a pass/fail assertion and the person responsible if it fails. Separate enforced software controls from prompt instructions. Flag unknowns. Never claim a test passed without observed results.',
      ...order.map((item,i) => (i+1) + '. ' + item.principle + '\n' + item.rule + '\nTest — ' + item.test)
    ].join('\n\n');
    focus('question');
    el('simulation').scrollIntoView({block:'start'});
  }
  el('advance').addEventListener('click', () => {
    if (index === cases.length-1) return finish();
    index++;
    render();
    focus('question');
    el('simulation').scrollIntoView({block:'start'});
  });
  el('restart').addEventListener('click', () => {
    index = 0;
    missed = [];
    el('tests').textContent = '';
    el('tests').parentElement.open = false;
    el('finish').querySelector('[role=status]').textContent = '';
    el('volume').value = '600';
    capacity();
    render();
    focus('question');
    el('simulation').scrollIntoView({block:'start'});
  });
  el('volume').addEventListener('input', capacity);
  capacity();
  render();
})();