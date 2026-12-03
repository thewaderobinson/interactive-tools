# Interactive projects

## Spire Field Guide

I built a guide that follows a deck during play and turns a finished run into a sequence of decisions I can revisit. In one solo Regent run, I healed from 63 to 91 before the final boss and won with 2 health. The floor history preserves both the choice and its observed outcome.

**[Open the two-health-point win](Spire-Regent-Run.md)**. See all 48 floors on one chart, then inspect any rest decision in the local explorer. The case uses an anonymized copy of my completed run. The explorer also accepts your own files and includes three labeled synthetic examples for testing its import behavior.

## Stillword

I wanted a one-word reading mode that let me glance at the surrounding sentence without losing my place. Stillword aligns one letter to a fixed guide. The nearby words move along the same line, and clicking one returns the reader to that point.

**[Watch the six-second comparison](Stillword-Demo.md)**. The single-word and context views play the same sentence together. An offline version lets you pause, step word by word, or select a neighboring word.

To use your own text or documents, [download the full local reading studio](Stillword-Reader.zip). Extract it, run `python -m http.server 8000 --bind 127.0.0.1` in the folder containing `index.html`, and open `http://127.0.0.1:8000`. [Display implementation](Stillword-Reading-Display.mjs)

## Offline Paradise

I built an ESP32-S3 road-trip arcade for stretches without cell service. Guests can join without a PIN, play a round, and leave the next passenger a fresh board.

**[Follow a guest’s first Road Trip Bingo claim](Offline-Paradise-Walkthrough.md)**. See what changes when a passenger spots a train, then try the same game offline in a single browser file.

## Picture to Block

I built an image-to-relief tool for textile printing. It keeps the artwork readable while you edit and reverses the design when it builds the printing block.

**[See the artwork, printing face, and expected impression](Picture-to-Block.md)**. Follow the cat’s curled tail through the three views, then rotate the exact block used for the comparison.

[Offline application and calibration kit](Picture-to-Block-Offline.zip) · [Original calibration plate](PRINT-FIRST-calibration.stl)
