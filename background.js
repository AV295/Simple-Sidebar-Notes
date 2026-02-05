// background.js
// Function to toggle the sidebar's visibility state
function toggleSidebar(command) {
    if (command === "toggle-sidebar-close") {
        // Find the currently active window
        browser.windows.getCurrent().then(windowInfo => {
            if (windowInfo && windowInfo.id) {
                // Read the current visibility state of *our* sidebar in this window
                browser.sidebarAction.getPanel({ windowId: windowInfo.id }).then(panelUrl => {
                    if (panelUrl) {
                        // Panel is currently open, so close it
                        browser.sidebarAction.setPanel({ windowId: windowInfo.id, panel: null });
                    } else {
                        // Panel is currently closed, so open it
                        browser.sidebarAction.setPanel({ windowId: windowInfo.id, panel: browser.runtime.getURL("sidebar/sidebar.html") });
                    }
                });
            }
        });
    }
}

// Listener for the declared command
browser.commands.onCommand.addListener(toggleSidebar);

function focusSidebarWindow() {
// Check if the browser.windows API is available before calling it
    if (typeof browser.windows !== 'undefined') {
        browser.windows.getCurrent({populate: true}).then(windowInfo => {
            if (windowInfo && windowInfo.id) {
                browser.windows.update(windowInfo.id, { focused: true });
            }
        });
    }
}

// 1. Check if the browser.sidebarAction API is available
if (typeof browser.sidebarAction !== 'undefined') {
    // 2. Listen for the sidebar button being clicked (onClicked is sometimes more robust than onShown)
    browser.sidebarAction.onClicked.addListener(focusSidebarWindow); 
    
    // (You can still listen to onShown as well, but this makes onClicked primary)
    // browser.sidebarAction.onShown.addListener(focusSidebarWindow); 
}

// Ensure commands still work if defined
if (typeof browser.commands !== 'undefined') {
    browser.commands.onCommand.addListener(command => {
        if (command === "toggle-sidebar-close") {
            // Your toggle logic goes here, or call the toggle function
            // ...
        }
    });
}

// (Keep the existing sidebarAction.onShown listener if you still want the open-on-click focus attempt)
browser.sidebarAction.onShown.addListener(focusSidebarWindow);