# Website media release protection

Run `node scripts/verify-site-assets.cjs` before every production deployment.
Netlify builds use this command. A missing or modified protected asset, missing
homepage film player, missing hero/product image reference, or broken homepage
asset path fails the build. Original media is retained in Git history.
If a media change is intentional, keep the previous file, add a versioned asset,
and explicitly review and update the manifest and homepage expectations.
Manual uploads must run this check first; Netlify Drop does not run builds.