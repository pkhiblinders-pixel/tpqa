/* AK Quality — SharePoint connection.
   Fill these four values (see README.md, step 2), commit, and GitHub Pages will serve the app.
   None of these are secrets: they only identify your tenant, your app registration and your site. */
window.AKQ_CONFIG = {
  tenantId: "",                      // Directory (tenant) ID from Microsoft Entra ID, e.g. "8f1c…"
  clientId: "",                      // Application (client) ID of the "AK Quality" app registration
  siteHost: "",                      // e.g. "yourcompany.sharepoint.com"
  sitePath: "",                      // e.g. "/sites/APRQuality"
  folder:   "AK Quality"             // folder created in the site's Documents library for photos and exports
};
