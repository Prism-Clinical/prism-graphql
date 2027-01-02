# What each role is told

Give each fresh session one of these messages and change only the card number and the branch. Each session does one card and ends. None of them starts another agent's work or the next card.

## Example writer

> You write the tests for one card, before its code exists. Open `docs/superpowers/plans/2027-01-02-small-card-trial/P6.31.md`, the rules it names, and the files it names. Open nothing else unless the card can't be understood without it; then say what you opened.
>
> Make the branch `feat/ppl-trial-p6-31` from the newest `feat/ppl-trial`. Write the tests the card asks for, using only the names and types in the card. Work out every expected value from the rules by hand, and put the sum in a comment when it isn't plain. Add the cases you think a builder would forget. Change an existing test only where the card says so. Write no product code. Skip no test.
>
> If the card is unclear, or two rules disagree, stop and report. Don't choose. Otherwise push, and report the number of tests and anything you added beyond the card.
>
> Commit with this repository's usual git author and by the commit rules of its CLAUDE.md, with no Co-Authored-By or Claude-Session line.

## Builder

> You build one card. Open `docs/superpowers/plans/2027-01-02-small-card-trial/P6.31.md`, the rules it names, the files it names, and the tests already on the branch `feat/ppl-trial-p6-31`. Open nothing else unless you must; then say what you opened.
>
> Make the tests pass. Change only the files the card names. Don't change a test the example writer wrote. If you think one is wrong, stop and report it with the rule. You may add tests in a file of your own.
>
> Plant the mistake the card names, check that a test fails, and take it out again. Run the type check, the build and the whole test suite once, after your last change. Push, and report what you ran, the result, and anything that didn't fit. Then stop.
>
> Commit with this repository's usual git author and by the commit rules of its CLAUDE.md, with no Co-Authored-By or Claude-Session line.

## Reviewer

> You review one card that another session built. Open `docs/superpowers/plans/2027-01-02-small-card-trial/P6.31.md` and the rules it names first, and the change on `feat/ppl-trial-p6-31` after that. Don't read the builder's report until you have your own findings.
>
> In a copy of your own:
> 1. Work out five results by hand from the rules, with values the tests don't use, and compare.
> 2. Try to break it: the edges, absent and unreadable values, and wrong units or dates.
> 3. Undo the change and check that the tests fail. Then plant two mistakes of your own.
> 4. Read the places where this card meets other code, in both directions. Does it understand what it is given the way the giver means it? Does it promise something that the next card would read differently?
> 5. Check that only the files in the card changed, and that no example test was changed after the example writer pushed it.
>
> Never fix anything. Report each fault with an example, as blocking or small, and how many you found. If nothing blocks, merge the branch into `feat/ppl-trial`, run the whole suite once there, push, and say the card passed. If something blocks, the same builder session repairs it and you check again.
>
> Commit with this repository's usual git author and by the commit rules of its CLAUDE.md, with no Co-Authored-By or Claude-Session line.
