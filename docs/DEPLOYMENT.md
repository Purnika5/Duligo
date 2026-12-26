# Deployment

[← Back to README](../README.md)

Duligo is a static site. Upload the files as they are; there is no build command or environment variable.

## GitHub Pages

1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/ (root)`, then **Save**.
4. When the deployment finishes, open `https://purnika5.github.io/Duligo/`.

## Other static hosts

On Netlify, Vercel, Cloudflare Pages or similar, use the repository root as the publish directory and leave the build command empty.

## Check after deploying

- [ ] The site root redirects to the sign-in page
- [ ] A demo account can sign in
- [ ] In the browser's network panel, `data/*.xml` requests succeed
- [ ] A lesson can be completed and its progress survives a reload
- [ ] The page works at phone width

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Content is out of date | The browser cached it, or the generator was not run |
| Works by double-click but not online | A file name's letter case differs; most hosts are case-sensitive |
| No pronunciation | The device has no voice for that language |
| No sound at first | Browsers allow audio only after a click or key press |
| Progress is missing | Storage is separate for each browser and web address |
