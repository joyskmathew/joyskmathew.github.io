---
title: "[CompTIA A+ Core 1] Domain 1: Mobile Devices Cheat sheet"
date: 2026-12-24 18:58:00
new_categories:
  - CompTIA
new_subcategory:
  - CompTIA A+ Core 1 Advent of Cyber 2026
new_tags:
  - Cheat_Sheets
  - Exam_Preparations
description: >-
  This is a last-minute revision cheat sheet for CompTIA A+ Core 1's Mobile
  Devices Domain.
image:
  path: >-
    /assets/img/posts/[CompTIA_A+_Core_1]_Domain_1_Mobile_Devices_Cheat_sheet/CompTIA
    A+ Mobile Devices Cheat Sheet.png
pin: false
math: false
mermaid: false
categories: []
tags: []
---
# Laptop batteries, keyboards &amp; RAM

## Lithium-ion batteries wear out

Laptops run on lithium-ion or lithium-ion polymer packs, which are light for the energy they hold. Older laptops used nickel-cadmium or nickel-metal hydride, and sealed lead-acid belongs in UPS units. Every lithium-ion pack loses capacity as it ages and racks up charge cycles, so runtime shrinks even when charging works perfectly.

| Battery report field | Meaning |
| -------------------- | ----------------------------------- |
| Design capacity | What the pack held when new |
| Full charge capacity | What it holds today at 100% |
| Cycle count | Full charge-discharge cycles so far |

\[tip\]Divide full charge capacity by design capacity to judge health. A worn pack still reaches 100% but drains fast. Charger and jack faults show up as slow or failed charging.\[/tip\]

## Swollen battery: stop and replace

A failing lithium-ion cell can build up gas and swell, and a swollen pack is dangerous if it is pressed, punctured or bent. Because the pack sits under the keyboard and touchpad, swelling pushes those parts up and forces the case apart. Shut the laptop down, unplug it, replace the battery and send the old one for proper recycling.

- Touchpad or keyboard lifting out of place
- Bottom cover bulging or case seams opening
- Laptop rocks on a flat desk

\[tip\]Calibrating the battery or limiting its charge level only affects how a healthy pack is charged and reported. Neither makes a swollen pack safe.\[/tip\]

## Fitting a replacement battery

Order the battery by the laptop maker's part number for that model. Packs that look alike can differ in voltage, cell layout and connector pinout, and some laptops refuse to charge a pack they do not recognize. Inside the laptop, an internal battery keeps powering the board after shutdown, so unplug its cable from the board before handling anything else.

\[tip\]The main battery keeps the board powered after shutdown. The coin-cell CMOS battery only keeps the clock and firmware settings, so removing it does not cut main power.\[/tip\]

## The keyboard is one part

A laptop keyboard is replaced as one assembly, which plugs into the system board by a flat ribbon cable that a latch locks in place. Liquid spills usually kill a group of keys by damaging the membrane under them. Windows runs it with the built-in keyboard driver, so swapping in the right part needs no new software.

- Plug in a USB keyboard to isolate the fault
- External works, built-in fails: built-in keyboard or its cable
- Both fail: look at the OS or the board
- Ribbon cable not latched: no key responds at all

\[tip\]A driver fault affects every key, and a layout change remaps characters rather than killing keys. A block of dead keys is physical damage.\[/tip\]

## Fn, Fn Lock and Num Lock

Small laptop keyboards give many keys a second job, reached by holding the Fn key. The top row carries both F1-F12 and media controls such as brightness and volume. Laptops without a number pad hide an embedded numeric keypad in a block of letter keys on the right.

| Settings | What it changes |
| ---------------------------- | ------------------------------------------------------ |
| Fn Lock or firmware key mode | Whether top-row keys send F1-F12 or their media action |
| Num Lock | Turns the embedded keypad letters into digits |
| Sticky Keys | Lets Shift, Ctrl and Alt latch for one press |
| Keyboard layout | Moves symbols and some letters for a region |

\[tip\]Fn Lock affects only the top row. Num Lock affects only the embedded keypad letters. Match the keys that misbehave to the setting that controls them.\[/tip\]

## Laptop RAM: SODIMMs

Laptops with upgradeable RAM, the working memory that holds running apps and their data, take small outline dual inline memory modules (SODIMMs), memory modules shorter than the DIMMs in desktops. Each DDR generation has its own pin count and key notch position, so a module seats only in a slot of the same generation. A 32-bit edition of Windows can use at most 4 GB; using more needs a 64-bit edition. Dual channel needs a module in both channels.

| Generation | Sodimm Pins |
| ---------- | ----------- |
| DDR2 | 200 |
| DDR3 | 204 |
| DDR4 | 260 |
| DDR5 | 262 |

\[tip\]Installed memory is what the system detects. Usable memory is what the OS can address. Mismatched module speeds just run at the slower speed. Graphics reserves only a little.\[/tip\]

# Laptop drives, wireless cards &amp; antennas

| Column 1 | sfsdsd |
| -------- | ------- |
| Value 1 | Value 2 |
| Value 3 | Value 4 |
|  |  |

why vnbbv