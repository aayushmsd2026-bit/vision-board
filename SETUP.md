# Set up your board

This takes about 15 minutes, one time only. It is free. No bank card is needed.

GitHub shows the website. Firebase (by Google) keeps your dreams and photos and checks who is signing in.

## 1. Make a Firebase project
1. Open https://console.firebase.google.com and sign in with your Google account.
2. Press **Create a project**. Give it any name. You can turn Google Analytics off.
3. Stay on the free **Spark** plan.

## 2. Turn on Google sign-in
1. Open **Authentication**, then press **Get started**.
2. Under **Sign-in method**, choose **Google**. Enable it, pick your support email, and save.
3. Open **Settings > Authorized domains** and add your GitHub address: `aayushmsd2026-bit.github.io`

## 3. Make the database
1. Open **Firestore Database** and press **Create database**.
2. Choose a location near you, for example Mumbai (`asia-south1`). You cannot change it later.
3. Choose **production mode**.

## 4. Lock it to your two accounts (most important)
1. In Firestore Database, open the **Rules** tab. Delete everything there.
2. Copy all the text from `firestore.rules` and paste it in.
3. Change the two sample emails to your two Gmail addresses, in small letters.
4. Press **Publish**.

Type the real emails only in Firebase. Do not save them in GitHub.

## 5. Connect the website
1. Open **Project settings** (the gear icon). Under **Your apps**, press the web icon `</>` and register an app. Do not tick Hosting.
2. Firebase shows a block called `firebaseConfig`. Copy its values into `config.js`.

These values are not secret. They only tell the website which project to use. Step 4 is the lock.

## 6. Turn on GitHub Pages
1. In this repository, open **Settings > Pages**.
2. Choose **Deploy from a branch**, then `main` and `/ (root)`. Press **Save**.
3. Wait a minute, then open https://aayushmsd2026-bit.github.io/vision-board/

## 7. Check the lock
1. Sign in with your account, then with your partner's account. Both should open the board.
2. Sign in with any third Google account. It must say the account is not allowed. If it opens the board, do step 4 again.

## Good to know
- Open the link in Chrome or Safari. Google sign-in does not work inside Messenger or Instagram.
- Anyone with the link can see the sign-in page. They cannot see your dreams, photos or names.
- The first person to sign in gets the red half of the heart. The second gets the blue half.
- Press your names at the top to change names, the board title, or to download a backup.
- On a phone: browser menu > **Add to Home screen**. It gets its own stamp icon.
