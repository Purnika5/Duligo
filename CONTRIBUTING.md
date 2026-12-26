# Contributing

1. Fork the repository and create a branch: `git checkout -b feature/short-name`
2. Run it locally: `python -m http.server 5500`
3. Make one focused change.
4. Complete the checklist below.
5. Open a pull request saying what changed and why, with screenshots for visual changes.

## Guidelines

- Keep the app free of runtime dependencies.
- Change progress through `storageService` so it is saved.
- Use the CSS variables in `base.css` instead of fixed colours.
- Escape user-entered text; prefer `textContent` to `innerHTML`.
- Follow the [content guide](docs/CONTENT_GUIDE.md) for course changes, and commit the generated files.

## Manual test checklist

There are no automated tests yet.

- [ ] Sign up, sign in and sign out
- [ ] Complete **two lessons in a row**
- [ ] Try all five exercise types
- [ ] Open all six views
- [ ] Switch course and theme
- [ ] Check a phone-width window
- [ ] Open `login.html` directly from disk
- [ ] Confirm the browser console has no errors
