## Memory Reclamation

[Table of Contents](#toc)

Ballooning asks the guest to give pages back. Compression comes next, and swapping to disk is the last resort.

### Stages

<table><tbody><tr><td><strong>State</strong></td><td>Threshold</td></tr><tr><td>High</td><td>400 percent of the minimum</td></tr></tbody></table>

- First bullet, with a note.[^1]
- Second bullet.

<img src="/book-media/part-3/image1.png" style="width:2in;height:1in" alt="A diagram of ballooning" />

Figure 1: The balloon driver inflates inside the guest.

[^1]: The note is read after the page text.
