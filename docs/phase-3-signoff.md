# Phase 3 sign-off · Systems

Open [Workbench](http://127.0.0.1:5180/) → **Library → Construction examples**. Choose a study to create an editable copy. Use a fresh copy for each exercise. The numbers below are test inputs, not design recommendations.

## Start with Fire and safety

- [ ] **Find a link.** Open **Components & relationships** below the drawing. Under **Bedroom smoke alarm**, choose **interconnects with Living room smoke alarm**. The menu closes, the button reads **Bedroom smoke alarm ↔ Living room smoke alarm** and Properties shows the two endpoints. Click the dotted line to reach the same editor. Press Escape with the dropdown open to dismiss it.
- [ ] **Check both ends.** Change Group from 1 to 2 and click **Save changes**. Select the living room smoke alarm on the drawing and follow its link back to the bedroom alarm. Group should still be 2. The connection appears once in the dropdown. A second, reversed link between the same alarms should be unavailable.
- [ ] **Create one.** Use **New relationship** below the drawing. Set From to Bedroom smoke alarm and To to Bathroom smoke alarm. Choose Wireless and Group 2, then **Create relationship**. The count goes from two to three. Review should still flag unverified alarm coverage.

![Fire and safety dropdown with one link under each of the bedroom and living room alarms](phase-3-relationships.png)

## Try the other seven studies

Use the dropdown or click a line to edit an existing link. To add one, choose the service first, then **New relationship**, **From**, **To** and **Create relationship**. Change From first because it determines the available destinations.

- [ ] **Plumbing · one sink, several services.** Under Cold water open Bathroom tee → Kitchen sink. Change PEX to Copper, cancel and reopen. Expect PEX. Select Kitchen sink, switch to Hot water and connect Kitchen heater → Kitchen sink. For Waste connect Kitchen sink → Bathroom drain. Choose Across first and set slope to 2% with equal end heights. Expect a slope conflict and an unverified vent. The cold connection should survive.
- [ ] **Electrical · power versus control.** In the panel’s Circuit 1 select Living room light. Set Circuit to 2. Follow **Lighting control ← Living room switch**, choose Dimmer and save changes. Return to Power and inspect the panel. The living room light belongs to Circuit 2 and the same switch still controls it.
- [ ] **HVAC · supply air.** In Review find the gap for Bathroom diffuser. Return to Properties. Add Living room branch → Bathroom diffuser with 45 L/s, Round and Across first. Trace Kitchen air handler → Living room branch → Bathroom diffuser. The missing supply link should clear for this diffuser. Sizing still needs review.
- [ ] **Communications · cable versus wireless.** Add the network switch → the spare bathroom data jack with Copper, 1000 Mbps and Across first. Note the routed length. Edit that link to Wireless and save changes. The link remains and its cable length drops out of the total.
- [ ] **Gas · incompatible fuel.** Follow the meter → the gas valve → the connected appliance. Edit the first link to Propane and try to save. Expect a fuel conflict. Return to Natural gas, set diameter to 20 mm and save. Reopen to verify both values.
- [ ] **Site utilities · survey limits.** Follow Main → Boundary → Entry 1. Add Boundary → Entry 2 with Water and Underground. Both entries should remain connected. Review should still flag missing survey evidence. The diagram cannot establish a measured trench length.
- [ ] **Energy · interface compatibility.** Add Inverter → Battery 2 with DC and 3 kW. Now change the existing Inverter → Electrical panel link from AC to DC. Saving should show an interface error. Cancel and verify the panel still uses AC and the new battery link remains.

## Before signing off

- [ ] **Move a sink in a fresh Plumbing study.** With Kitchen sink selected, click Edit in plan. Set the first offset to 7130 mm and Apply changes. Return to Systems and open Bathroom tee → Kitchen sink. It should be stale and excluded from routed length. Try Across first → Review proposed route → Close → Cancel. Reopen and confirm it is still stale. Choose Along first → Review proposed route → Save manual edits and approve batch. Expect 2820 mm and separate manual and approved revisions in History.
- [ ] **Check visibility.** In Electrical show HVAC with the eye icon. The overlay should be faint. Power stays active. Hiding HVAC must preserve its connections.
- [ ] **Check persistence on one study.** After Save changes, use the top **Save**, enter a decision summary and **Commit changes**. Reload and return to Systems in the same design. Reopen the link, check its values, remove it and Undo. It should return exactly once.
- [ ] **Start empty.** Library → New design → Systems should contain no example equipment. Add Plumbing, place an Inlet and a Tee, then connect them with Draw route. Click for a bend, Finish sketch and create. Change the bend height, try switching services and confirm the editor asks you to save or cancel.
- [ ] **Check approval.** In another empty design choose Review → Propose bathroom → Vanity first. Uncheck Shower, review the recalculated preview and approve. Check the saved revision includes the vanity and omits the shower.

**Hold sign-off** if a label hides the selected item, the wrong link opens, a canceled edit survives, a hidden link disappears from the design, or the editor counts a stale route. Record the study, window width, last click and expected result. Engineering verification and generated sheets are separate milestones.

Reviewer __________  Date __________  Decision __________

