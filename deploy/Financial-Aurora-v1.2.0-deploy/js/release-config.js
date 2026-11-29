/* Generated production config. Rebuild from release.config.json. */
(() => {
  window.AuroraReleaseConfig = Object.freeze({"version": "v1.2.0", "imageBase": "https://cdn.aurora-racing.com/financial-aurora/v1.0.0/assets/", "shopURL": "https://lab.aurora-racing.com/#shop"});
  window.AuroraAssetURL = path => new URL(String(path).replace(/^assets\//, ''), window.AuroraReleaseConfig.imageBase).href;
})();
