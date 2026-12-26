# EasyStore Item Pictures

A small Windows program that lets staff add pictures to the items in their Easy Store inventory system, many at once, instead of one by one. Not made by or connected to the makers of Easy Store.

**[Download the newest version](https://github.com/morsyfadl/EasyStore-item-pictures/releases/latest)** (the Setup file) and open it. If Windows blocks it, extract the newest `ItemPictures-x.y.z.zip` instead and open `Install.bat`. The computer needs Easy Store installed. The program must first be enabled on the database by its administrator.

## What it can and cannot do

- It puts a picture on an item that has none, and takes off a picture that it added itself.
- It works as a database user that the server allows to change only the item picture. It checks this at every connection and stops if it is not true.
- Every change is written to a log table in the same database.
- Pictures can come from this computer, the clipboard, the company's website, or an image search. The website address and search key are kept in the database, not here.

## No secrets here

There is no password, server address or key in this repository. The program uses the connection that Easy Store already has on the computer. `tools/sign.ps1` compares every file with that real login before each release and refuses to continue if any part of it appears.

## Updates

An installed copy looks at `release/latest.json` each time it opens. A new version is used only if it is signed with the owner's private key, which is not on GitHub.

## Files

| Folder | What it is |
|---|---|
| `app` | The program: `server.ps1` (window), `engine.ps1` (all database statements), `update.ps1`, `page.html`, `app.js` |
| `setup` | Install, launch and uninstall. `Item Pictures.exe` is built from `tools/exe` |
| `tools` | Signing and publishing a new version, owner only |
| `release` | Signed versions |

The font is IBM Plex Sans Arabic (SIL Open Font License, `app/fonts/LICENSE.txt`).
