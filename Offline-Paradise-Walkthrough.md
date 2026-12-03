# Offline Paradise · A round of Road Trip Bingo

I built Offline Paradise so two travelers could share a road-trip arcade where cell service drops out. I gave guests a way to play without a PIN or a saved profile. In the standalone demo, a passenger can mark a passing train, earn five road points, and leave the next guest a fresh board.

![Two views of the same four Bingo squares. Before the tap, only the free space is marked and the score is zero. After the tap, “See a train” is also marked and the score is five.](offline-paradise-first-claim.png)

## Play a round offline

**[Open the standalone arcade file](Offline-Paradise.html)** and choose **Download raw file**. Open the downloaded HTML in your browser. From here you can disconnect from the internet.

1. Choose **Guest**. The dashboard displays **Guest · no save**.
2. Select **Play** in the bottom navigation. Under **Road Trip Bingo**, choose **Open board**. The center square is free.
3. Tap a sighting. In the illustrated round, **See a train** turned green and the score went from **0 to 5**. That square locks after the first claim. Your board is shuffled, so the train may be elsewhere or absent.

Select **Switch profile** and enter as **Guest** again for a fresh board and zero points. Just returning to the dashboard preserves the current round.

## What I built and checked

The hardware version serves the arcade over an ESP32-S3’s own Wi-Fi network. I embedded a copy of the portal in the firmware so the device has a fallback when the SD card is missing. The standalone HTML packages the same game logic for one-person play.

The illustration reconstructs four adjacent tiles from a scripted run of the original standalone file. The check followed the guest controls, repeated the claim, returned to the dashboard, and entered a fresh guest session. The game made zero network requests and wrote nothing to browser storage during that sequence. Two-device hotspot play still needs a hardware test.

The portfolio copy uses generic demo profiles. To build the firmware, copy `HotspotSettings.example.h` to `HotspotSettings.h` beside the sketch and set a hotspot password. [Firmware and web source](Offline-Paradise-v1.zip)
