# Language switching

All UI text is available in English, Chinese and Malay.

## Sub-features

- `lang-deeplink` `?lang=zh` and `?lang=ms` render that language.
- `lang-control` the language control switches language and saves it.

## How to get to it (user POV)

- Open `?lang=zh` or `?lang=ms`.
- Use the language switch in the controls.

## Driving it with verify-browser

Preconditions:

- The instance passed `doctor.sh`, and `verify-browser.mjs start` has run.

- **Chinese.** `node $B goto "$URL/?lang=zh"`, wait 6 s. `node $B eval 'document.documentElement.lang'` is `zh-Hans-MY`.
- **Malay.** `node $B goto "$URL/?lang=ms"`. `lang` is `ms-MY`.
- **Proof.** screenshots and the `lang` attribute.

## Gotchas

- Language is saved in localStorage (`bj-lang`); use a fresh browser profile or pass `?lang=` explicitly.
