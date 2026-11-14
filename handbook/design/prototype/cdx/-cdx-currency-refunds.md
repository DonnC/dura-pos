# Cash refund currencies

13 November 2026. Design only in cdx; Flutter and backend code are unchanged.

## The shop workflow

Open Recent sales, choose Return beside the original receipt, enter the quantities
that came back and choose a reason. Keep sellable-return checkboxes per product.
The same screen now offers USD, ZWG or split cash for the newer cash payment types.
For split cash, enter the USD part; Dura calculates the ZWG remainder. Review shows
the items beside each cash payout on tablets, then requests Owner approval.
There is no added currency-selection page or extra confirmation dialog.

A receipt involving only one cash currency suggests that currency. A receipt with
more than one currency received or given as change asks for an explicit choice.
The helper asks the cashier to agree the currency with the customer. This is a
proposed shop policy, not a claim about legal refund requirements.

The screen shows the original receipt's goods value and the cash leaving the till
as separate figures. It does not refund gross cash received or return original
change a second time. The original payment is available in a collapsed detail.
The original prices, line discounts and saved exchange rate apply, even if today's
product prices or shop rate have changed. No original rate means no converted
refund: the screen asks the Owner to check the receipt instead of inventing one.

## Cash shortage and recovery

Available USD and ZWG are checked separately. A shortage appears beside the
currency choice, with Add cash to till, and blocks Review. The return draft stays
in place when visiting Money in or leaving/reopening the screen. For USD-priced
shops, Money in now records USD or ZWG separately. The shortage shortcut preselects
the needed currency, and completion returns straight to the same return draft.
No conversion or sales income is created by this cash movement. An alternative
cash currency can be chosen with the customer; this flow does not silently replace
cash with kept change, credit or an unconfirmed mobile-money refund.

Approval checks the current drawer again. If cash changed during review, no money,
stock or linked return is posted. The message asks the cashier to go back and
change the allocation. No PIN is stored in the return draft.

Saving makes a linked return; the sale receipt remains unchanged. The completion
shows the actual USD and/or ZWG payout. Linked-return history retains these amounts
and the rate, rather than labeling every refund as cash in the pricing currency.
A failed local save shows no success check and offers Retry saving. Retry saves
the same in-memory return, without applying its cash or stock changes again.
This is browser prototype recovery; a production durable transaction is not built.

## Partial-return amounts

Each goods line uses cumulative original-price rounding, as before. USD refunds
are exact cents. The cumulative pricing-currency remainder assigned to ZWG is
converted with the receipt rate, minus ZWG already refunded. This avoids repeatedly
rounding each partial return in isolation. The example check returns 27, 28 and
27 ZWG cents across three parts, totaling the original 82 cents.

## Scope and assumptions

- The new converted-refund examples use USD pricing and USD/ZWG cash, matching the
  preceding checkout slice. Other pricing currencies retain their existing plain
  cash-return design; these examples do not imply all currency pairs are covered.
- Owner approval remains necessary for every payout, including an Owner using the
  till. A Cashier sees only their own eligible receipts; tablet adds no permission.
- Refund currency is agreed with the customer. A mixed original payment does not
  force a proportional reproduction of its original tender mix, especially when
  change was paid in another currency. The Owner approves the explicit payout.
- Refunded goods value stays bounded by original quantities and prices. Existing
  kept-change returns keep their allocation rules and do not enter this flow.
- The original rate is used; no exchange fee or fresh rate lookup is added.
  Physical cash denominations are not modeled. Provider refunds remain separate.
- The prototype history is bounded local sample data. No production journal,
  schema, migration, sync, restore or fiscal operation changed.
- Physical-device, scanner/keyboard-inset, TalkBack and vendor checks remain open.
  Figma stays deferred until design coverage and final Owner review are complete.

## Preview

Open [-cdx-preview.html](-cdx-preview.html), choose **Refund cash currencies**,
then switch Device between mobile and tablet portrait/landscape. Individual examples
are searchable as `fx-return` in [-cdx-coverage.html](-cdx-coverage.html).
The local PNG snapshots are ignored by Git and are generated for review only.

![Phone review](-cdx-fx-refund-review-phone.png)
![Tablet allocation](-cdx-fx-refund-split-tablet.png)
![Phone cash shortage](-cdx-fx-refund-short-zwg-phone.png)

## Verification

The focused refund check passed allocation, saved-rate use, draft recovery,
insufficient cash, approval-time balance changes, Cashier/Owner boundaries,
cumulative rounding and once-only retry. It checked 120 layouts at four sizes in
light, dark and enlarged text and captured eight ignored local preview images.
Existing quantities/partial returns passed 72 layouts; quiet receipts passed 48.
The preview board switches between real 390 px and 1024 px iframe viewports.
These are browser checks, not physical-device or service validation.

The refreshed catalog passed 100 routes, 183 state examples, 28 dialogs and
112 dialog layouts, covering every dialog and completion site. Operations also
passed 96 layouts. Missing-rate receipt preview was checked separately and shows
Not recorded. No PNG image is tracked by Git.
