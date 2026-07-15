// Background Service Worker – Web Scraper Pro v1.2

// Relay messages from content scripts to popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (sender.tab) {
    chrome.runtime.sendMessage(message).catch(() => {});
  }
  return false;
});

// Save defaults on install
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.storage.local.set({
      scraperSettings: {
        ignoreHeader: false, ignoreNavbar: false,
        ignoreSidebar: false, ignoreFooter: false,
        includeFrontMatter: true, autoScroll: true,
      }
    });
  }
});
