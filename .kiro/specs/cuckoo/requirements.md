# Requirements: Cuckoo

## R1 First open
WHEN the app opens with no saved data THEN it SHALL show a time picker in the center with
the line "我准备踩点去 [干嘛]" / "I'm planning to arrive just in time to [do something]".
The time is required; the "what for" text is optional.

## R2 Steps
- R2.1 The user SHALL add a step from common presets in one tap, each with a default length.
- R2.2 The user SHALL add a custom step: name first, then minutes with -/+ buttons and a slider.
- R2.3 Steps SHALL be reordered by drag, renamed by tapping the name, deleted by swipe left or ×.
- R2.4 A deleted step SHALL be restorable with Undo. Clearing all steps SHALL ask first.
- R2.5 A default routine SHALL be applied in one tap: 梳洗 5, 早餐 10, 如厕 10, 换装 10, 通勤 30 (65 min).

## R3 Backward schedule
- R3.1 Each step's latest start SHALL be the target minus the steps after it; the last step
  SHALL end exactly at the target.
- R3.2 Any edit SHALL update the schedule at once.
- R3.3 WHEN the steps need more minutes than are left THEN a progress bar SHALL show the gap,
  with a vehicle that gets faster as the gap grows (up to a rocket).

## R4 Running
- R4.1 "Start the plan" SHALL lock the target time and show the today view: now, next, time left.
- R4.2 At each step's time an alarm SHALL ring (fading in), with a page alert and a system
  notification when allowed. The cuckoo's mood SHALL match: gentle on time, urgent when late,
  happy when done.
- R4.3 The alarm SHALL offer Next and Delay. Tap once = Delay, tap twice = Next, shake = Delay.
- R4.4 WHEN a step runs over THEN the plan SHALL re-project, show the minutes late, and offer
  one-tap squeeze / skip choices and a "catch up" that spreads the cut.
- R4.5 WHEN the user picks Delay THEN the later steps SHALL absorb the delay (by length or
  evenly, set in Settings) so the target stays the same where possible.
- R4.6 After the last step a success page SHALL show how close to the target the user was.

## R5 Settings
- R5.1 Repeat: off, weekdays, every day, or picked weekdays. On a repeat day the plan is set up
  by itself while the target is still ahead.
- R5.2 Templates can be switched, copied, renamed, deleted (asks first) and created.
  Templates survive a reload; switching changes the schedule.
- R5.3 Sounds: global volume, tap to listen, a sound per step, upload your own. Built-in sounds
  are soft and license-clean, shipped in the repo, credited in SOUNDS.md.
