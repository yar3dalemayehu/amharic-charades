# የምልክት ጨዋታ · Amharic Charades

A tiny static web app for playing charades in Amharic. Pick a difficulty, choose how many words to draw, and go. No build step, no dependencies.

## Features
- Four difficulty tiers plus a "My words" tier saved in the browser (localStorage)
- Word count and ፊደል (syllable) chips on every word, matching the classic charades gestures
- Hide mode: words are blurred until tapped, so you can pass the phone to the actor
- Timer (1, 2, 3 or 5 minutes) with a beep and vibration at the end
- Amharic gesture cheat sheet
- Light and dark mode

## Project structure
```
index.html   page markup
style.css    styles
script.js    app logic
words.js     the word bank
```

## Run locally
Open `index.html` in a browser, or serve the folder:
```
npx serve .
```

## Deploy to Vercel
1. Push this folder to a GitHub repo.
2. In Vercel, choose **Add New → Project** and import the repo.
3. Leave the framework preset as **Other**. There is no build command and no output directory to set.
4. Click **Deploy**.

## Editing the word bank
`words.js` holds four arrays (`easy`, `medium`, `hard`, `extreme`) of `[አማርኛ, English hint]` pairs.
