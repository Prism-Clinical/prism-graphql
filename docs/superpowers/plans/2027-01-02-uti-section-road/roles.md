# What each role is told

Give each fresh session one of these messages and change only the card number and the branch. Each session does one card and ends. None of them starts another agent's work or the next card.

## Example writer

> You write the tests for one card, before its code exists. Open `docs/superpowers/plans/2027-01-02-uti-section-road/P6.36.md`, the rules it names, and the files it names. Open nothing else unless the card can't be understood without it; then say what you opened.
>
> Make the branch `feat/ppl-uti-p6-36` from the newest `feat/ppl-uti-base`. Write the tests the card asks for, using only the names and types in the card. Include the examples under "With the cards that use it". Work out every expected value from the rules by hand, and put the sum in a comment when it isn't plain. Add the cases you think a builder would forget. Change an existing test only where the card says so. Write no product code. Skip no test.
>
> If the card is unclear, or two rules disagree, stop and report. Don't choose. Otherwise push, and report the number of tests and anything you added beyond the card.
>
> Commit with this repository's usual git author and by the commit rules of its CLAUDE.md, with no Co-Authored-By or Claude-Session line.

## Builder

> You build one card. Open `docs/superpowers/plans/2027-01-02-uti-section-road/P6.36.md`, the rules it names, the files it names, and the tests already on the branch `feat/ppl-uti-p6-36`. Open nothing else unless you must; then say what you opened.
>
> Make the tests pass. Change only the files the card names. Don't change a test the example writer wrote. If you think one is wrong, stop and report it with the rule. You may add tests in a file of your own.
>
> Plant the mistake the card names, check that a test fails, and take it out again. Run the type check, the build and the whole test suite once, after your last change. Push, and report what you ran, the result, and anything that didn't fit. Then stop.
>
> Commit with this repository's usual git author and by the commit rules of its CLAUDE.md, with no Co-Authored-By or Claude-Session line.

## Reviewer

> You review one card that another session built. Open `docs/superpowers/plans/2027-01-02-uti-section-road/P6.36.md` and the rules it names first, and the change on `feat/ppl-uti-p6-36` after that. Don't read the builder's report until you have your own findings.
>
> In a copy of your own:
> 1. Work out five results by hand from the rules, with values the tests don't use, and compare.
> 2. Try to break it: the edges, absent and unreadable values, and wrong units or dates.
> 3. Undo the change and check that the tests fail. Then plant two mistakes of your own.
> 4. Do this one first. Work one example through this card and the cards it names under "With the cards that use it", with a unit, a date or a code that isn't the usual one. Does the next card get what it expects? Then read the places where this card meets other code, in both directions.
> 5. Check that only the files in the card changed, and that no example test was changed after the example writer pushed it.
>
> Never fix anything. Report each fault with an example, as blocking or small, and how many you found. If nothing blocks, merge the branch into `feat/ppl-uti-base`, run the whole suite once there, push, and say the card passed. If something blocks, the same builder session repairs it and you check again.
>
> Commit with this repository's usual git author and by the commit rules of its CLAUDE.md, with no Co-Authored-By or Claude-Session line.

## Whoever writes a card

> Before a card is given out, try its examples against the real code in a throwaway copy of the newest base, and run the full suite there once. Name every existing test that changes. Name the cards that will use the result, with one example worked through with them. Throw the copy away, so that it can't steer a builder.

## Reviewer of the joined branch

After every five cards, and always before a card that connects earlier ones to the result of a plan. Always a session that wrote, built or reviewed none of them.

> Review the branch `feat/ppl-uti-base` from the last reviewed commit, which the coordinator names. Open the cards that joined since then, and the rules they name. Look above all between the cards: does one give what the next one expects, in units, steps, dates, codes and unknown values? Work out at least five examples by hand that go through two cards or more. Plant mistakes, and see whether a test fails.
>
> Never fix anything. For each fault give an example, its card, whether it is blocking, medium or small, and whether the card's own reviewer had found it. Say whether the branch is safe to build on.
