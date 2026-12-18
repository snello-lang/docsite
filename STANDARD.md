# The standard of snello-lang.org

Every page of the site is held to this standard. A pull request that adds or changes a page meets it, and its review checks it. The rules marked **checked** are enforced by the build, which fails when one is broken.

The standard draws on [Diátaxis](https://diataxis.fr), the [Google developer documentation style guide](https://developers.google.com/style) and the [Microsoft Writing Style Guide](https://learn.microsoft.com/style-guide/welcome/).

## What each section is for

Each section serves one kind of reading, as Diátaxis separates them. A page does one job and links to the others for the rest.

| Section | Kind | Reader | Written in |
|---|---|---|---|
| Home, Install | getting started | someone deciding whether to use Snello | docsite |
| The book | learning: how to write Snello, one feature at a time | a developer writing Snello | docsite |
| The specification | reference: what a program means | anyone who needs the exact rule | snello, `_docs/spec` |
| Community | how to take part | anyone | docsite, the community page; snello, its security policy and code of conduct |

## Every page

1. **A title** that names what the page covers. The book is a folder per chapter: the chapter's opening is its `index.md`, titled with the chapter's number, `6.`, and each section is a page of its own beside it, numbered within the chapter, `6.1.`, and named for its place, `01-a-first-borrow.md`. A link into the book goes to the page that holds what it names. **Checked:** every link and every anchor reaches its page.
2. **A description:** one sentence, at most 160 characters, that says what the page covers. It is what search results and link previews show.
3. **An opening paragraph** that says what the reader will know or be able to do by the end of the page.
4. **Headings in order:** a page's sections start at level 2, and no level is skipped.
5. **Nothing that belongs elsewhere.** A book chapter teaches; it links to the specification for the exact rule, and at most once, at the end of its opening page, to the design note in snello's repository for the reasoning. The design notes are not on the site. It names no compiler internals: no paths of the compiler's source, no test programs, no issue numbers, no dates.
6. **Nothing that is not true of snello's `main`,** which the site documents. A feature that is not built is not described as built.

## Writing

- **Address the reader as "you"**, in the present tense and the active voice: "you write", "the compiler refuses".
- **One idea a sentence.** Prefer short sentences and common words; define a term the first time it is used, and use it the same way after.
- **Say exactly what happens.** Name the command, the type and the message, and avoid hedges such as "usually" or "should" where the behaviour is certain.
- **Link text says where it goes:** "the [ownership chapter](…)", never "click [here](…)".
- **Lists and tables** for items the reader compares or follows in order; prose for reasoning.
- **Snello's name** is written "Snello", the command `snello`.

## Examples

Every whole program in the book is built and run, with a compiler built from snello's `main`, which the site documents, and the page shows what it did (`scripts/examples.mjs`). A piece of a program is labelled `ignore`, and is neither built nor run.

1. **An example is a whole program, in a `snello` block.** The build builds it and runs it, and Run shows its output. **Checked:** a program that does not build, or that ends with a status other than 0, fails the build.
2. **A label after `snello` says what else a block is:** `no_run` for a program that is built but not run, such as a server; `compile_fail` for a program the compiler refuses; `test` for a test file, which `snello test` runs and whose tests must pass, and `test_fail` for one whose tests fail, to show what a failure prints; `ignore` for a piece the text shows alone, such as a signature, which is neither built nor run. A test file's name ends in `_test.snello`, and the code it tests may sit in its hidden lines; `args="-run ^$ -bench ."` gives `snello test` its flags, as a benchmark needs. A piece is the exception: a whole program with hidden lines comes first. **Checked:** a `compile_fail` program that builds fails the build, and so do a `test` file whose tests do not pass, a `test_fail` file that does not fail by a test, and a test file whose name does not end in `_test.snello`.
3. **A program the compiler refuses** teaches a rule. Run shows the compiler's message; when the compiler offers a fix, Apply fix shows the change in the code and the output of the fixed program. The fix is the one the language server prefers, applied by the build. **Checked:** the fixed program builds and runs.
4. **The page shows the lines the text is about.** The other lines of the program begin with `# ` and stay hidden until Show all lines; Copy and Run take the whole program.
5. **A note explains a name on one line,** for instance who owns a value there. It is written under the line, as `#> name: text`, and shows when the reader points at the name or moves to it. **Checked:** the name is a word of the line above the note.
6. **The same program in Go** may follow a program, in a `go compare` block; the Go button shows it beside the program, or under it on a narrow page. **Checked:** it prints what the Snello program prints.
7. **Output shown in the text** is a `text` block right after the program, or after its Go version. **Checked:** it is what the program prints, or the compiler's message; for a test file, what `snello test` prints, aside from what it measures: durations, and a benchmark's count and time per operation.
8. **A file name,** `title="name.snello"`, names the program in the compiler's messages and above the code; `main.snello` when not given, and `main_test.snello` for a test file.
9. **Code is formatted as `snello fmt` formats it:** indented with tabs, which the site shows two columns wide.
10. **Every code block names its language:** `snello` for Snello, `go` for Go, `sh` and `powershell` for commands, `text` for output, `toml` for `snello.mod`.
11. **Commands are ones the reader can type,** starting from a module they created on an earlier page or the same page.

## Links

- **A link to a page of the site** uses the page's address, `/book/06-borrows/`. **Checked:** every such link reaches a page.
- **A link outside the site** is a full `https://` address.
- **A file of the Snello repository** is linked on GitHub, never named as a path the reader cannot follow.

## Accessibility

- Text and links meet WCAG 2.2 AA contrast, 4.5:1, in both the light and the dark theme.
- Every image has alternative text that says what it shows; a decorative image has empty alternative text.
- Meaning is never carried by colour alone.
- Tables have a header row.
