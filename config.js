/* AK Quality — SharePoint connection.
   Fill these four values (see README.md, step 2), commit, and GitHub Pages will serve the app.
   None of these are secrets: they only identify your tenant, your app registration and your site. */
window.AKQ_CONFIG = {
  tenantId: "1e8ff736-d0ed-4090-b33e-b9c1bec360d4",                      // Directory (tenant) ID from Microsoft Entra ID, e.g. "8f1c…"
  clientId: "251edafa-7b00-4e60-8f1c-938889016c0e",                      // Application (client) ID of the "AK Quality" app registration
  siteHost: "https://bhaaje.sharepoint.com",                      // e.g. "yourcompany.sharepoint.com"
  sitePath: "https://bhaaje.sharepoint.com/sites/tpqa",                      // e.g. "/sites/APRQuality"
  folder:   "AK Quality"             // folder created in the site's Documents library for photos and exports
};
