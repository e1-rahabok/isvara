# A lesson of a course

Address: `/learn/<topic>/lessons/<n>`. This file holds the words of one lesson: the browser tab, the trail, the label before what to read first, and the links to the lessons before and after. The lesson's title, its sections and its technical notes come from the Book and are not here. Words that the lesson shares with the course page, such as "You will be able to", are in common.md. Change the text under a heading. Keep each heading, and keep any word in braces, such as {title}: the site fills it in.

## browser-title
<!-- Shown: the title of the browser tab and of search results; {title} is the title of the lesson, {course} the name of the course -->
{title} · {course}

## description-with-line
<!-- Shown: the short description that search results show when the lesson says what the reader will be able to do; {line} is that sentence -->
You will be able to {line}

## description-plain
<!-- Shown: the short description that search results show when the lesson has no such sentence; {course} is the name of the course, {title} the title of the lesson -->
{course}: {title}, from the Book's own sections.

## trail-lesson
<!-- Shown: the last step of the trail above the title; {n} is the lesson number -->
Lesson {n}

## read-first
<!-- Shown: the label above the sections to read before the lesson -->
Read first

## previous-lesson
<!-- Shown: the link at the end of the lesson, to the lesson before; {n} is its number, {title} its title -->
← Lesson {n}: {title}

## all-lessons
<!-- Shown: the link at the end of the first lesson, back to the course page -->
← All lessons of the course

## next-lesson
<!-- Shown: the link at the end of the lesson, to the lesson after; {n} is its number, {title} its title -->
Next lesson {n}: {title} →
