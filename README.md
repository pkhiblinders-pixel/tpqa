# AK Quality — Site map & third-party QC

Live site map of the 489-villa township with RFI and DPR status, Pre/Post checklists, a 3D villa inspector and Excel import/export.
This repository is the **GitHub Pages** edition: the app is hosted by GitHub, and **all data is stored in your SharePoint site**, behind your company's Microsoft sign-in.

| What | Where it lives |
| --- | --- |
| App (HTML, checklist library) | This GitHub repository, served by GitHub Pages |
| RFI register | SharePoint list **AKQ RFIs** (one item per RFI) |
| DPR log | SharePoint list **AKQ DPR** (one item per DPR update) |
| Defects | SharePoint list **AKQ Defects** (one item per defect, logged straight against a villa) |
| Monthly progress | SharePoint list **AKQ Progress** (one item per monthly status Excel) and **AKQ Progress Readings** (your corrections to how a status line is read) |
| Remark classifications | SharePoint list **AKQ Settings** (your Major / Minor / Not a point decisions for points written in remarks) |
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
  allowedDomains: [],                          // or e.g. ["yourcompany.com"] for the whole company
  viewers:        []                           // optional: client emails with view-only access (can also be added in the app)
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

The first time a **site owner** signs in, the app creates the lists (**AKQ RFIs**, **AKQ DPR**, **AKQ Defects**, **AKQ Progress**, **AKQ Progress Readings**, **AKQ Settings**) and the **AK Quality** folder in Documents.
After that, members only need Edit access to the site.

---

## Using SharePoint directly

The two lists show readable columns, so you can sort, filter, build views or connect Power BI without opening the app:

- **AKQ RFIs**: RFI ID (Title), Villa, RFI date, Activity, Sub-stage, Pre/Post, Floor, Status, Contractor, Raised by, Major, Minor, NC, Closed date, Forced
- **AKQ DPR**: Villas, DPR date, Activity, Engineer, Progress, Reviewed
- **AKQ Defects**: Villa, Defect date, Severity, Defect, Activity, Floor, Area, Contractor, Found by, Status, Verified on, Photos. It is created automatically the next time a site owner opens the app.

Each item also has a **Payload** column. It holds the full record (points, checklist results, remarks and photo links) and is what the app reads.
**Do not edit Payload by hand**: change the record in the app. Edits to the other columns are overwritten the next time the record is saved in the app.

## Moving data from the Claude version

In the Claude version, open **RFIs → Export Excel**. In this version, use **Import** and choose that file.
RFIs are matched on RFI Number. Photos are not carried over; re-attach any you need.

## Testing locally

Run `npx serve .` in this folder, then add `http://localhost:3000/` as a second SPA redirect URI in the app registration.

## Client access (view only)

Clients can open the app and see everything — map, issues, RFIs with photos, DPRs, defects, progress and PDFs — without being able to change anything.

1. **Give them read access in SharePoint.** Site → Settings → Site permissions → Share site only → enter the client's email → **Read** (Visitors). A client outside your company gets an invitation email and accepts it once. This is what really protects the data: SharePoint refuses any change from a Read-only account, even outside the app.
2. **Add them in the app.** Click your name (top right) → **Client access (view only)** → type the email → Add. (Or list them in `config.js`: `viewers: ["client@abc.com"]`.)
3. **Send them the app link.** They tap **Sign in with Microsoft**, enter their email, then their password (work or Microsoft account) or the one-time code Microsoft emails to them. Their name shows "Client · view only" and every add / edit / delete button is hidden.

Remove a client from the same Client access list (and from the SharePoint site permissions).

Note: the app never stores passwords. Sign-in always goes through Microsoft, so there is no separate password for you to manage or reset.

## Android app (APK)

`AKQuality.apk` in this folder is a small Android app (about 160 KB) that opens your AK Quality site full screen. It is for phones where Chrome's **Install app** does not work.

- Keep `AKQuality.apk` next to `index.html` in the repository. The **Android app** button in the site offers it to Android users.
- After installing, users tap **Open in the app** once on the site. That tells the app which link to open. Or they paste the link on the app's first screen.
- Inside the app: Microsoft sign-in, offline use, camera and gallery photos, and PDF / Excel downloads (saved to **Downloads › AK Quality**) all work. SharePoint links open in the phone's browser.
- Android 7 or newer. Android shows **Install unknown apps** and possibly a Play Protect warning, because the app does not come from the Play Store. That is expected for an app shared this way.
- The app is signed with a key that is **not** in this folder. To ship an updated APK later, the same key must be used, or users have to uninstall the old app first. Keep the key file safe and never upload it to GitHub.

## Offline use

The app works without a connection once it has been opened online on that phone or computer.

- **Opening offline:** the app and its libraries (3D, Excel, PDF) are kept on the device. Records show from the copy saved the last time it was online.
- **Saving offline:** RFIs, defects, DPR updates, deletions and photos are saved on the device straight away. A pill at the top shows **Offline · N to send**.
- **Back online:** everything waiting is sent to SharePoint automatically, in the order it was made, photos first. The pill disappears and a message confirms how many changes went through. If SharePoint refuses a change (for example, permissions), it stays on the device and the pill shows **Retry**.
- Photos already in SharePoint are also kept on the device once viewed (the newest 600), so they show offline too.
- Signing in needs the internet. Once signed in, Microsoft keeps you signed in for some time (usually about a day of not using the app, and longer if you use it daily). If you have been away longer, you are asked to sign in again when you are back online; nothing waiting on the device is lost.
- Changes saved offline stay on that device until they are sent. Clearing the browser's site data before they are sent would delete them.

## Updating the app

Upload the new files to the repo, replacing the old ones. That's all.

Installed phones update by themselves. Every time the app is opened or brought back to the front (and every 10 minutes while open) it checks GitHub for a newer `index.html`. If nothing is open it reloads straight away; if someone is in the middle of a form it waits and shows **"A new version of the app is ready — Update now"**. No one needs to delete and re-add the app.

Each release changes the line `<meta name="akq-build" content="…">` at the top of `index.html`; that's how the app knows a new version exists. GitHub Pages can take a minute or two to publish after you upload.

## Troubleshooting

| Message | Fix |
| --- | --- |
| "Connect to SharePoint" screen | `config.js` is empty or not committed. |
| "Microsoft sign-in library could not load" | `msal-browser.min.js` is missing from the repo. Upload it next to `index.html`. |
| Old error still shows after updating | Close the app fully and reopen it, or hard-refresh (Ctrl+Shift+R) so the new version loads. |
| "AADSTS50011 redirect URI mismatch" | The SPA redirect URI must match the Pages URL exactly, including the trailing slash. |
| "Need admin approval" | An admin must grant consent for `Sites.ReadWrite.All` (step 2.6). |
| "SharePoint: Access denied" | The user needs Edit access to the site. The first sign-in must be by a site owner. |
