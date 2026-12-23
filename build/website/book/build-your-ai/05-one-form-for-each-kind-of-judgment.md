# One form for each kind of judgment

![Four forms of knowledge: prose, misconception line, catalog row, numbered steps](images/05-forms.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Prose**: the reason
- **Misconception line**: a wrong reading and its fix
- **Catalog row**: an exact number
- **Numbered steps**: the order of checks

Notes on the diagram:
- One fact in each bullet or row

Arrows: `-->` solid, `..>` dashed.

</details>

Can't you just write everything you know as plain text? You can. But then your code has to find a number inside a paragraph, and you have to read a whole page to check one fact.

Three readers use your knowledge: the model, the agent code and you. The model reads sentences well, code needs exact values, and you want to check a fact at a glance. So choose the form by what you write down. Take tyre pressure:

- Write a reason as prose. "A soft tyre bends more as it rolls, so the car burns more fuel."
- Write a wrong belief on one line, in the words people use, with its correction. "The tyre looks fine, so the pressure is fine. Wrong: a tyre can lose a quarter of its pressure and still look normal."
- Write an exact number as a row in a catalog, a table that your code can compute with. "Front tyre, cold: 2.3 bar."
- Write the order of your checks as numbered steps. "1. Measure the pressure. 2. Look for a nail. 3. Test the valve."

Whatever the form, put one fact on each line. When a fact turns out to be wrong, you know which line to fix.
