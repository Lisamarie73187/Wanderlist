Run the following steps in order. Stop and report if any step fails.

1. **Type check**: run `npm run build` — fix any TypeScript errors before continuing
2. **Ask for branch name**: ask the user what to name the branch (suggest a kebab-case name based on the current changes if you can infer it)
3. **Create and switch to branch**: `git checkout -b [branch-name]`
4. **Stage all changes**: `git add -A`
5. **Ask for commit message**: ask the user for a short commit message, or suggest one based on the staged changes
6. **Commit**: use the message with the Co-Authored-By trailer
7. **Push**: `git push -u origin [branch-name]`
8. Report success and print this reminder:
   > PR ready! Once it's open on GitHub, run `/code-review --comment` to post inline review comments, or `/code-review ultra` for a deeper multi-agent review.

If `npm run build` fails, show the errors and stop — do not commit broken code.
