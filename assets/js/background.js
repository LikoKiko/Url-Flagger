const ACTION_PAGE = 'index.html';

function openApp() {
    chrome.tabs.create({
        url: chrome.runtime.getURL(ACTION_PAGE)
    });
}

if (chrome.action && chrome.action.onClicked) {
    chrome.action.onClicked.addListener(openApp);
} else if (chrome.browserAction && chrome.browserAction.onClicked) {
    chrome.browserAction.onClicked.addListener(openApp);
}
