# Setting up ASCEND (instructions for a Blob agent)

The person asking wants their own copy of this app in their own Space.

1. Clone this repository and copy everything except `.git`, `README.md` and `SETUP.md` into a new folder named `ascend` in your Space folder (it holds `app.json`, `server.ts`, the other `.ts` files, and `public/`).
2. Save it (`blob space save ascend`). It's an app with a server: saving type-checks and starts it. If it reports an error, fix it and save again.
3. Rename the item to `ASCEND` if it isn't named that, and give the person its link (the app's own address). Don't share it by link with anyone else unless they ask.
4. Tell them: open the link, answer the setup questions (goal, body, training, schedule, food), and the app writes their targets and program, then a short tour. On iPhone: Safari › Share › Add to Home Screen, then open ASCEND from the home screen and tap Turn on for notifications.

Notes:
- The first person to open it is the app's owner; their AI runs on their own Blob account.
- Password-reset emails are optional and need a `resend_key` app setting; nothing else needs keys.
