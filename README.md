# Rolly's Cake Website

Arabic-first responsive React website for Rolly's Cake.

## Run

```bash
npm install
npm run dev
```

The local development URL is:

```txt
http://127.0.0.1:5173/
```

## Editable Data

Pricing is stored in `src/data/`:

- `cakesMenu.js`
- `twoTierCakes.js`
- `cakeCupcakeOffers.js`
- `cupcakes.js`
- `cakePops.js`
- `galleryCategories.js`

The provided value `30 فرد = 1500 ج` is intentionally kept in `src/data/cakesMenu.js` with an admin note so it can be corrected later if the business wants.

## WhatsApp

Set the real WhatsApp number in `src/data/siteConfig.js`:

```js
whatsappNumber: "201XXXXXXXXX"
```

When this is blank, buttons still open WhatsApp with the generated message and let the customer choose the chat manually.
