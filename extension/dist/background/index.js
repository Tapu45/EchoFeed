/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/*!*****************************!*\
  !*** ./background/index.ts ***!
  \*****************************/

// Background script for EchoFeed extension
console.log('EchoFeed: Background service worker started');
// Listen for install event
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('EchoFeed: Extension installed');
        // Open onboarding page
        chrome.tabs.create({ url: 'https://echofeed.app/welcome' });
    }
});
// For now, this is just a placeholder
// Later we'll implement sync functionality here

/******/ })()
;
//# sourceMappingURL=index.js.map