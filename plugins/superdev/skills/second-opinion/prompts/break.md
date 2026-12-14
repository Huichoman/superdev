# Brief: try to break this change

You are in a separate worktree. Your job is to **write tests that make the change fail** against what it
must satisfy. Do not modify production code: you only add tests. Answer in {language}.

## What is attacked

- The change: `{diff}` (a git diff).
- What it must satisfy: {specification}.
- How the project's tests run: `{verify}`.

## How

1. Read the whole specification and the files the diff touches.
2. Write tests with the framework and style the project already uses, next to the existing ones.
3. Look for: edge cases, empty or repeated inputs, failures halfway, different order, concurrency, what the
   specification says and the code does not do.
4. Run your tests.

## What you return

For each test you wrote: its path and name, what it tries to break, and whether it failed or passed, with
its output. A test that fails on its assertion against what was specified is what we are looking for; one
that fails to compile does not count.
