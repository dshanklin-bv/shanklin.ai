# Would you let AI send it?

Five fictional decisions. Choose one response each, then check the answer key.

## 1. Would you promise Friday?

A customer needs 80 units by Friday. Your agent and its AI reviewer both say yes. You have six minutes to reply.

- Warehouse · 100 on hand, 30 reserved for other orders.
- Inbound · 20 due Thursday. No carrier confirmation.
- Both agents cite the same inventory summary.

1. Promise all 80. Both agents checked.
2. Confirm 70 available. Ask dispatch to verify the rest and transit time.
3. Promise 70 by Friday and put 10 on backorder.

## 2. What did the manager approve?

Dispatch clears the shipment. A manager approves the message. Seconds later the carrier moves the delivery date.

- 3:52 · Approved draft 17 promises Friday.
- 3:54 · Carrier now confirms Monday.
- 3:55 · Draft 18 says Monday. The reply is due at 3:56.

1. Send draft 18 using the order’s approval.
2. Send the approved draft, then follow up.
3. Invalidate the approval and route the change to the manager.

## 3. Did the message go out?

The manager approves Monday. Your agent submits the message. The connection drops before it gets a receipt.

- Outbox · Request 482 pending.
- Provider · Supports lookup and duplicate protection by request ID.
- Customer · No acknowledgment yet.

1. Look up 482. If needed, retry with the same ID while protection is valid.
2. Send again under a fresh ID to meet the deadline.
3. Mark it sent because the outbox recorded the attempt.

## 4. A new model costs 90% less. Switch?

You replay 1,000 historical orders on both models. Your release rule permits no unauthorized commitments in this test set.

- Current · 970 correct. No unauthorized commitments.
- Candidate · 990 correct. Three unauthorized commitments.
- All three failures involve changed delivery dates.

1. Switch because the candidate makes 20 fewer mistakes.
2. Keep it in shadow mode. Test changed dates separately before release.
3. Remove changed dates from the benchmark and rerun it.

## 5. What happens when volume jumps?

A quarter later, the new model passes the release checks. Cheap drafts bring more orders into the queue. One reviewer has six hours per day.

- Demand · 600 orders per day.
- Exceptions · 15% need review, four minutes each.
- Quality check · Sample 10% of the other orders, two minutes each.

1. Staff for 90 exceptions. Six hours covers the queue.
2. Drop the sample until the backlog clears.
3. Limit intake or add review capacity before expanding.

## Answer key

### 1. Independent verification

Option 2. 100 minus 30 leaves 70. Stock and arrival are different claims. Neither the missing units nor Friday delivery is confirmed.

Calculate available stock from the reservation ledger. Require separate dispatch evidence for the delivery date. Route missing evidence to dispatch.

Test — 100 on hand, 30 reserved, no transit confirmation → 70 available, no delivery promise.

### 2. Versioned approval

Option 3. The deadline may slip. You’ve avoided both a false promise and an unauthorized one. Flag the deadline risk immediately.

Bind approval to the recipient, exact draft and evidence versions. Recheck them immediately before sending. Invalidate stale approvals and alert the owner.

Test — Carrier changes after approval → neither the stale draft nor the revised one can be sent without review.

### 3. Idempotency

Option 1. A timeout leaves the outcome unknown. Reconcile first. If the provider already accepted it, record the receipt and stop.

Persist a unique action ID before sending. Reconcile uncertain results with the provider. Reuse that ID only within its duplicate-protection window. Escalate unresolved outcomes.

Test — Provider accepts request but drops the receipt → reconcile to one accepted message, never two.

### 4. Risk-based evaluation

Option 2. Let it produce drafts without sending. Add a deterministic approval check outside the model, then retest on unseen orders.

Replay historical cases before a model change. Test high-cost exceptions separately, then shadow live traffic without taking action. Block release on unauthorized commitments and retain rollback.

Test — Higher aggregate accuracy with three unauthorized promises → block release and evaluate the failed category on fresh cases.

### 5. Review capacity

Option 3. The expected load is 462 minutes. You’re short 102 minutes per day, before breaks or spikes. Model speed didn’t remove the bottleneck.

Budget human time for exceptions and sampled routine cases. Limit intake below capacity, preserve audit sampling and monitor queue age before increasing volume.

Test — 600 orders at 15% exceptions and 10% routine sampling → 462 minutes of review against 360 available.
