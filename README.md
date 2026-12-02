# AK Quality — Site map & third-party QC

Live site map of the 489-villa township with RFI and DPR status, Pre/Post checklists, a 3D villa inspector and Excel import/export.
This repository is the **GitHub Pages** edition: the app is hosted by GitHub, and **all data is stored in your SharePoint site**, behind your company's Microsoft sign-in.

| What | Where it lives |
| --- | --- |
| App (HTML, checklist library) | This GitHub repository, served by GitHub Pages |
| RFI register | SharePoint list **AKQ RFIs** (one item per RFI) |
| DPR log | SharePoint list **AKQ DPR** (one item per DPR update) |
| Site photos | SharePoint › Documents › **AK Quality/Photos/yyyy-mm/** |
| Excel exports | SharePoint › Documents › **AK Quality/Exports/** (every "Export Excel" also saves a copy here) |

Nothing is stored on GitHub except the app itself.

---

## Setup (about 20 minutes, once)

### 1. Pick the SharePoint site

Use an existing team site or create one (for example `https://yourcompany.sharepoint.com/sites/APRQuality`).
Note two values:

- **siteHost**: `yourcompany.sharepoint.com`
- **sitePath**: `/sites/APRQuality`

Give site engineers **Edit** (Members) access so they can raise RFIs and upload photos. Viewers can be **Read** (Visitors).

### 2. Register the app in Microsoft Entra ID

1. Go to **entra.microsoft.com → Applications → App registrations → New registration**.
2. Name: `AK Quality`. Supported account types: **Accounts in this organizational directory only**.
3. Redirect URI: platform **Single-page application (SPA)**, value `https://<your-github-user>.github.io/<repo-name>/`, including the trailing slash.
4. Click **Register**, then copy the **Application (client) ID** and **Directory (tenant) ID**.
5. Open **API permissions → Add a permission → Microsoft Graph → Delegated permissions** and add:
   - `User.Read`
   - `Sites.ReadWrite.All`
6. If your tenant does not allow users to consent to apps themselves, ask an administrator to click **Grant admin consent**.

The app uses **delegated** permissions: everyone signs in as themselves and can only reach what their own SharePoint permissions allow.

### 3. Fill in `config.js`

```js
window.AKQ_CONFIG = {
  tenantId: "<Directory (tenant) ID>",
  clientId: "<Application (client) ID>",
  siteHost: "yourcompany.sharepoint.com",
  sitePath: "/sites/APRQuality",
  folder:   "AK Quality",
  allowedUsers:   ["you@yourcompany.com"],   // only these accounts may open the app
  allowedDomains: []                          // or e.g. ["yourcompany.com"] for the whole company
};
```

### Sign-in: Microsoft accounts only

The app shows nothing but a "Sign in with Microsoft" screen until someone signs in. There is no other way in.

- **Who can sign in:** the app checks `tenantId`, `allowedUsers` and `allowedDomains`. Anyone else sees "This account does not have access" and must sign out.
- **Hard enforcement (recommended):** go to Entra admin centre → **Enterprise applications** → *AK Quality* → **Properties**. Set **Assignment required** to **Yes**. Then go to **Users and groups** and add only the people allowed in. Microsoft will refuse everyone else before the app even loads. `config.js` is public on GitHub Pages, so treat the allowlist there as a second layer, not the only one.
- Use a work or school (Microsoft 365) account, because SharePoint does not work with personal outlook.com accounts.
- The data itself is protected by SharePoint permissions. Even if someone got past the screen, Graph would refuse them unless they were members of the site.

## Install on your phone

The app is a Progressive Web App (PWA). It installs like a normal app, with its own icon and full screen, and it opens offline to the last loaded records.

**iPhone / iPad**
1. Open the GitHub Pages link in **Safari**. Chrome on iOS cannot install apps.
2. Tap **Share** (the square with an arrow), then **Add to Home Screen**, then **Add**.
3. Open *AK Quality* from the home screen and sign in once.

**Android**
1. Open the link in **Chrome**.
2. Tap **Install app** when it pops up, or open the menu ⋮ and tap **Install app** / **Add to Home screen**.

**Desktop (optional):** Chrome or Edge show an install icon in the address bar.

**App Store / Play Store (optional):** paste your GitHub Pages URL into [PWABuilder](https://www.pwabuilder.com). It packages the app for the Play Store (Trusted Web Activity) and for the App Store (this needs an Apple developer account, $99/yr). Most teams don't need this, because Add to Home Screen gives the same app.

These values are identifiers, not secrets, so they are safe in a public repository.

### 4. Publish with GitHub Pages

1. Push these files to the repository's `main` branch: `index.html`, `checklists.js`, `config.js`, `.nojekyll`, `README.md`.
2. Open **Settings → Pages**. Set Source to **Deploy from a branch**, Branch to **main**, and folder to **/ (root)**. Save.
3. After a minute the app is live at `https://<your-github-user>.github.io/<repo-name>/`.

### 5. First sign-in

The first time a **site owner** signs in, the app creates the two lists (**AKQ RFIs**, **AKQ DPR**) and the **AK Quality** folder in Documents.
After that, members only need Edit access to the site.

---

## Using SharePoint directly

The two lists show readable columns, so you can sort, filter, build views or connect Power BI without opening the app:

- **AKQ RFIs**: RFI ID (Title), Villa, RFI date, Activity, Sub-stage, Pre/Post, Floor, Status, Contractor, Raised by, Major, Minor, NC, Closed date, Forced
- **AKQ DPR**: Villas, DPR date, Activity, Engineer, Progress, Reviewed

Each item also has a **Payload** column. It holds the full record (points, checklist results, remarks and photo links) and is what the app reads.
**Do not edit Payload by hand**: change the record in the app. Edits to the other columns are overwritten the next time the record is saved in the app.

## Moving data from the Claude version

In the Claude version, open **RFIs → Export Excel**. In this version, use **Import** and choose that file.
RFIs are matched on RFI Number. Photos are not carried over; re-attach any you need.

## Testing locally

Run `npx serve .` in this folder, then add `http://localhost:3000/` as a second SPA redirect URI in the app registration.

## Updating the app

Replace `index.html` or `checklists.js` and push. Data in SharePoint is untouched.
To change the Pre/Post checklist library, edit `checklists.js`. Each sub-stage is `[id, name, method, code, tolerance, [pre items], [post items]]`, and a leading `!` marks a hold point.

## Troubleshooting

| Message | Fix |
| --- | --- |
| "Connect to SharePoint" screen | `config.js` is empty or not committed. |
| "AADSTS50011 redirect URI mismatch" | The SPA redirect URI must match the Pages URL exactly, including the trailing slash. |
| "Need admin approval" | An admin must grant consent for `Sites.ReadWrite.All` (step 2.6). |
| "SharePoint: Access denied" | The user needs Edit access to the site. The first sign-in must be by a site owner. |
