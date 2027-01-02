# Phase 2 walkthrough

Open [Workbench](http://127.0.0.1:5180/). In **Library**, enter a new name such as `Phase 2 check` and choose **New design**. Use this test house throughout. Leave the design DSL closed.

## 1. Place a window by eye

- [ ] Choose **Window** on the bottom toolbar. A 900 mm window should appear immediately on the south wall. Drag it toward the middle of the 11,800 mm shell. A solid green vertical guide should appear. Release and check **Properties → Offset from west** for **5450 mm**.
- [ ] Drag again. Hold **Option** on Mac or **Alt** on Windows before releasing slightly off-center. The offset should follow your drop. The magnet beside zoom turns snapping off for repeated free moves. Turn it back on.
- [ ] Enter `5450.125` in Properties. Switch to Review and back before applying. The value should still be there. Apply, undo and redo. Exact values should stay exact.

## 2. Lay out and furnish the shell

- [ ] Choose **Wall**. Click the south wall near the right end, then the north wall directly above. Choose **Name space → Bath**, then click the smaller enclosed space. One divider should exist. No fixtures should appear until you choose one. Select **Add Sink**. Drag it and undo once to return it to its starting spot.
- [ ] Choose **Room → Living** and click near the left end. Add **Kitchen** farther along the same space. Look for two dotted outlines with no wall between them. Select Kitchen, choose **Rename** and try a name with spaces. Try placing another room inside Kitchen. Expect a warning. Cancel.
- [ ] Click exposed Kitchen floor. Choose **Resize boundary**. Drag an edge and confirm. Check that no wall appeared. Press **Delete** or **Backspace**. Check that objects remain. Undo, then try **Delete room** on the plan. Undo again.
- [ ] Select Living and choose **Enclose with walls**. Drag a circle and check the dimensions. Cancel and verify no walls appeared. Try again, snap the west edge to the shell and confirm. Only dashed portions should become walls. Undo once to remove them together.
- [ ] Repeat the enclosure and select its new divider. Move it. The dimensions on both sides should update. Remove it. Living and Kitchen should both remain. Try placing another label outside the shell and check that the editor keeps the plan intact.
- [ ] Add a door, a deck and a roof rise through **Add item**. In **3D**, turn on Layers → Roof to see the slope. Turn Roof off to see inside again. The deck should extend outside and the interior should stay the same size.

## 3. Follow one sink

- [ ] Choose **Browse → Bath → Sink**. Note its ID. Move it in Plan, switch to 3D, then move it again. Check that Properties and Plan reflect the new position. Try an arrow key with the canvas focused.
- [ ] Choose **Browse → Plumbing · Water supply** and find that ID. Add an Inlet with **+ Device**. Select it, choose **Start route**, click an empty point for a bend and click the sink. Click the line, bend and sink letter in turn. Each should open its own details. Start another route and cancel. The original should stay intact.

## 4. Check shared defaults and exceptions

- [ ] Under **Classes → New material**, enter `BlackWalnut` and display name `Black walnut`. In the same batch, create `SideTable` with width 350, depth 350 and height 520 mm. Choose Black walnut, add the class and apply. Place two via **Add item → Custom classes**. Check **Browse → Material takeoff** for two tables.
- [ ] Open **Classes → SideTable**. In the class definition, change `width=350mm` to `width=400mm` and apply. The two placed tables should stay 350 mm wide. A new one should measure 400 mm.
- [ ] Select a table and choose **Edit class** in Properties. Change `material.surface=BlackWalnut` to `material.surface=BlackWalnut,Oak`. Apply. Change one table’s surface to White oak in Properties and apply. Reopen the class and try removing `,Oak`. The preview should identify the affected table and block the edit. Cancel.

## 5. Measure and explain the plan

- [ ] Choose **Plan → Layers → Dimensions**. Check the wall lengths and opening sizes. Enable **Clearances** at the same time. Select a fixture and confirm you can tell what the gap measures. Inspect a door swing and its review warning.
- [ ] In Plan, use **Diagram → Dimension**. Click the shell edge and a parallel divider. Enter a new span, preview both sides and cancel. Try again, confirm and undo. Hold Option or Alt for free points.
- [ ] Pin a **Callout** to a wall. Try “Load-bearing” and decline the proposal. Add a **Label**, draw a **Zone** across rooms and add a **Flow arrow**. Reverse its direction. Switch area units and toggle **Layers → Annotations**. Check the sink connection and takeoff.

## 6. Save and decide

- [ ] Choose **Save**, describe what changed and commit. Note the design name and revision. Open another design, then reopen the test house from Library. Find the same sink in Plan and 3D. Check the window offset, table sizes, material exception, water connection, callout and flow arrow.

Sign off only if the house is accurate and the controls felt usable without architectural training. Record the design name, revision and any confusing step. If something failed, include the item ID, expected result and what happened. This review covers editor behavior. Construction readiness requires separate review.
