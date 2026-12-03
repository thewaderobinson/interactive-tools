# Stillword · Keeping your place in a sentence

When I tried reading one word at a time, losing my place meant losing the context of the sentence. I wanted to keep my eyes in one spot and still see the words just before and after the one I was reading.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="stillword-comparison-still.png">
  <img src="stillword-comparison.gif" alt="Two synchronized reading views. Both align the active letter to a fixed guide. The left view shows only the current word. On the right, the preceding and following words remain visible as the sentence moves.">
</picture>

*Six-second portfolio animation reconstructed from Stillword’s sample passage, focus-letter function, and punctuation timing. Both views use the same type size and base pace of 120 words per minute.*

**[Play or step through the comparison](Stillword-Comparison.html)**. On GitHub, choose **Download raw file** and open the HTML in a browser. Choose **Next** to advance both views one word, or select a word in the context view to jump there. Left and right arrow keys also step through the sentence.

## The design decision

Centering each whole word would put its focus letter in a different place as word lengths changed. Instead, the reader measures the active letter and shifts the entire line until that letter meets the fixed guide. Neighboring words keep their order and spacing. A reader who wants to revisit a word can select it directly.

Try stopping on **“same,”**. The single-word view shows that one word. In the context view, “stayed” is still visible to the left and “yet” appears to the right. The comma gives both views a 640-millisecond hold at this pace, compared with 500 milliseconds for an ordinary word.

The comparison demonstrates the interface and uses a short passage from the reader’s original sample. Reading speed and comprehension were not measured.

[Original display code](Stillword-Reading-Display.mjs) · [Full reading studio](Stillword-Reader.zip)
