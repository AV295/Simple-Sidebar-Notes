// =====================================================================
// == DOM ELEMENTS & GLOBAL STATE ======================================
// =====================================================================

const notesList = document.getElementById('notes-list');
const contentInput = document.getElementById('note-content-input');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search-btn');
const newNoteBtn = document.getElementById('new-note-btn');
const deleteNoteBtn = document.getElementById('delete-note-btn');
const exportBtn = document.getElementById('export-btn');
const importFile = document.getElementById('import-file');
const notesListSection = document.getElementById('notes-list-section');
const splitterHandle = document.getElementById('splitter-handle');
const notesContainer = document.getElementById('notes-container');

// Status Bar elements
const noteCountSpan = document.getElementById('note-count');
const selectedIndexSpan = document.getElementById('selected-index');
const charCountSpan = document.getElementById('char-count');

let allNotes = [];
let filteredNotes = [];
let activeNoteId = null;

// =====================================================================
// == CORE DATA & PERSISTENCE ==========================================
// =====================================================================

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 5);
}

function saveNotes() {
    browser.storage.local.set({ notes: allNotes });
}

function loadNotes() {
    browser.storage.local.get('notes').then((result) => {
        allNotes = result.notes || [];
        filterNotes();

        if (allNotes.length > 0) {
            selectNote(allNotes[0].id);
        } else {
            selectNote('new');
        }

        // Aggressive Focus Injection: Wait 100ms for browser to settle
        setTimeout(() => {
            notesList.focus();
        }, 100);

    }).catch(error => {
        console.error("Failed to load notes from storage:", error);
        allNotes = [];
        filterNotes();
        setTimeout(() => {
            notesList.focus();
        }, 100);
    });
}

// =====================================================================
// == UI UPDATES =======================================================
// =====================================================================

function updateStatusBar() {
    noteCountSpan.textContent = allNotes.length;

    if (activeNoteId && activeNoteId !== 'new') {
        const noteIndex = allNotes.findIndex(n => n.id === activeNoteId);
        selectedIndexSpan.textContent = noteIndex !== -1 ? `${noteIndex + 1}/${allNotes.length}` : '-';
        charCountSpan.textContent = contentInput.value.length;
    } else {
        selectedIndexSpan.textContent = '-';
        charCountSpan.textContent = contentInput.value.length;
    }
}

// =====================================================================
// == NOTE LIFECYCLE & SELECTION =======================================
// =====================================================================

function newNoteState() {
    activeNoteId = 'new';
    contentInput.value = '';
    contentInput.focus();

    document.querySelectorAll('.note-title').forEach(el => el.classList.remove('active'));
    updateStatusBar();
}

function selectNote(noteId) {
    if (noteId === 'new') {
        newNoteState();
        return;
    }

    activeNoteId = noteId;
    const selectedNote = allNotes.find(n => n.id === noteId);

    if (selectedNote) {
        contentInput.value = selectedNote.content;
    } else {
        newNoteState();
        return;
    }

    // Update active class in list
    document.querySelectorAll('.note-title').forEach(el => el.classList.remove('active'));
    const selectedLi = document.querySelector(`.note-title[data-id="${noteId}"]`);
    selectedLi?.classList.add('active');

    selectedLi?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    updateStatusBar();
}

function deleteActiveNote() {
    if (activeNoteId && activeNoteId !== 'new') {
        const selectedNote = allNotes.find(n => n.id === activeNoteId);
        if (selectedNote && confirm(`Are you sure you want to delete note: "${selectedNote.title}"?`)) {
            const indexToDelete = allNotes.findIndex(n => n.id === activeNoteId);

            allNotes = allNotes.filter(n => n.id !== activeNoteId);
            saveNotes();
            filterNotes();

            if (allNotes.length > 0) {
                // Select the next title (or the previous one if deleted the last)
                const nextIndex = Math.min(indexToDelete, allNotes.length - 1);
                selectNote(allNotes[nextIndex].id);
            } else {
                newNoteState();
            }
        }
    }
}

// --- Function in sidebar.js ---
function autoSaveHandler() {
    const content = contentInput.value;
    // Use a CRLF-friendly split to get the full first line
    const firstLine = content.split(/\r?\n/)[0].trim();
    let title = firstLine || 'Untitled Note';

    if (activeNoteId === 'new') {
        // --- NEW NOTE LOGIC: Title derived from first line of content ---
        if (!content.trim()) return;

        const newNote = {
            id: generateId(),
            title: title,
            content: content,
            creationDate: new Date().toISOString(),
            modificationDate: new Date().toISOString(),
        };
        allNotes.unshift(newNote);
        activeNoteId = newNote.id;

        saveNotes();
        filterNotes();
        selectNote(activeNoteId);

    } else {
        // --- EXISTING NOTE LOGIC: CONTENT SAVE ONLY ---
        const noteIndex = allNotes.findIndex(n => n.id === activeNoteId);
        if (noteIndex !== -1) {

            // 1. CRITICAL: Update the note's stored content and modification date.
            // This is the line that ensures the text content is saved.
            allNotes[noteIndex].content = content;
            allNotes[noteIndex].modificationDate = new Date().toISOString();

            // 2. Title synchronization: derive title from the full first line of content
            // unless the user is actively editing the title (contentEditable).
            const titleSpan = document.querySelector(`.note-title[data-id="${activeNoteId}"] .note-title-text`);
            const newTitleFromContent = title;

            if (titleSpan) {
                // If the user is editing the title directly, don't overwrite their changes.
                if (document.activeElement !== titleSpan) {
                    if (allNotes[noteIndex].title !== newTitleFromContent) {
                        allNotes[noteIndex].title = newTitleFromContent;
                        titleSpan.textContent = newTitleFromContent;
                    }
                } else {
                    // If titleSpan is focused, keep the visible text in sync with stored title
                    const storedTitle = allNotes[noteIndex].title;
                    if (titleSpan.textContent !== storedTitle) {
                        titleSpan.textContent = storedTitle;
                    }
                }
            }

            saveNotes(); // Saves the updated allNotes array to storage
        }
    }
    updateStatusBar();
}

// =====================================================================
// == TITLE EDITING HANDLERS ===========================================
// =====================================================================

function startTitleEditing(liElement) {
    const titleSpan = liElement.querySelector('.note-title-text');
    if (!titleSpan) return;

    titleSpan.contentEditable = "true";
    titleSpan.focus();
    document.getSelection().selectAllChildren(titleSpan);
}

// --- Function in sidebar.js ---
function finalizeTitleEdit(titleSpan, noteId) {
    // 1. Turn off editing mode
    titleSpan.contentEditable = "false";
    titleSpan.blur();

    const newTitle = titleSpan.textContent.trim() || 'Untitled Note';
    const noteIndex = allNotes.findIndex(n => n.id === noteId);

    if (noteIndex !== -1) {
        // If the title didn't change, revert the visible span text and exit
        if (allNotes[noteIndex].title === newTitle) {
            titleSpan.textContent = newTitle;
            return; 
        }

        // 2. Update the title property and modification date
        allNotes[noteIndex].title = newTitle;
        allNotes[noteIndex].modificationDate = new Date().toISOString();
        
        // COMMENT: Do NOT modify allNotes[noteIndex].content or contentInput.value here.
        // COMMENT: The F2 title edit is now independent of the memo content.

        saveNotes();
        updateStatusBar();
    }
}

// =====================================================================
// == LIST RENDERING ===================================================
// =====================================================================

function renderNotesList(notesToRender = allNotes) {
    notesList.innerHTML = '';

    if (notesToRender.length === 0) {
        const li = document.createElement('li');
        li.textContent = searchInput.value ? 'No matching notes found.' : 'No notes saved.';
        li.style.padding = '10px';
        li.style.cursor = 'default';
        notesList.appendChild(li);
        return;
    }

    notesToRender.forEach((note) => {
        const li = document.createElement('li');
        li.classList.add('note-title');
        li.dataset.id = note.id;
        li.draggable = true;
        li.tabIndex = -1; // Make list items selectable but not part of default tab order

        if (note.id === activeNoteId) {
            li.classList.add('active');
        }

        const titleSpan = document.createElement('span');
        titleSpan.classList.add('note-title-text');
        titleSpan.textContent = note.title;
        titleSpan.contentEditable = false;
        li.appendChild(titleSpan);

        // Click handler: select note and give focus to the list
        li.addEventListener('click', () => {
            selectNote(note.id);
            notesList.focus(); // Ensure list retains focus after click
        });

        // Double-click handler: start title editing
        titleSpan.addEventListener('dblclick', (e) => {
            // Only allow double-click editing on the currently selected note
            if (note.id === activeNoteId) {
                e.preventDefault();
                startTitleEditing(li);
            }
        });

        notesList.appendChild(li);
    });

    updateStatusBar();
}

// =====================================================================
// == SEARCH & FILTERING ===============================================
// =====================================================================

function filterNotes() {
    const query = searchInput.value.toLowerCase();

    clearSearchBtn.style.display = query ? 'flex' : 'none';

    if (!query) {
        filteredNotes = allNotes;
    } else {
        filteredNotes = allNotes.filter(note =>
            (note.title && note.title.toLowerCase().includes(query)) ||
            (note.content && note.content.toLowerCase().includes(query))
        );
    }

    renderNotesList(filteredNotes);

    // If the active note is filtered out, select the first one or start a new note.
    if (activeNoteId !== 'new' && !filteredNotes.some(n => n.id === activeNoteId)) {
        if (filteredNotes.length > 0) {
            selectNote(filteredNotes[0].id);
        } else {
            newNoteState();
        }
    }
}

// =====================================================================
// == EVENT LISTENERS (KEYBOARD) =======================================
// =====================================================================

// --- Global Key Handler (F2, Ctrl+F, Title Editing Enter/Escape) ---
document.addEventListener('keydown', (e) => {

    // 1. Ctrl+F / Cmd+F Logic (Focus Search Input)
    if (e.key === 'f' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
        return;
    }

    // 2. F2 Logic (Start Title Editing)
    // Starts editing if the list is focused AND the active note is not 'new'
    if (e.key === 'F2' && document.activeElement === notesList && activeNoteId !== 'new') {
        e.preventDefault();
        const activeLi = document.querySelector('.note-title.active');
        if (activeLi) {
            startTitleEditing(activeLi);
        }
        return;
    }

    // 3. Enter/Escape Logic (Ends Title Editing)
    if (e.target && e.target.classList.contains('note-title-text') && e.target.contentEditable === "true") {
        const titleSpan = e.target;
        const noteId = titleSpan.closest('.note-title').dataset.id;
        const note = allNotes.find(n => n.id === noteId);

        if (e.key === 'Enter') {
            notesList.focus();
            finalizeTitleEdit(titleSpan, noteId);
         // 2. CRITICAL: Use setTimeout to execute focus command after the browser 
        //    has finished processing the keydown/blur sequence.
        setTimeout(() => {
            notesList.focus(); 
        }, 0); 

        // 3. Prevent further processing in capture phase
        e.stopImmediatePropagation();

        } else if (e.key === 'Escape') {
            e.preventDefault();
            
            // Revert the visible text
            if (note) {
                titleSpan.textContent = note.title;
            }
            
            // Stop editing and remove focus
            titleSpan.contentEditable = "false";
            titleSpan.blur();

            notesList.focus(); // Keep focus in list
        }
        return; // Handled editing keys, stop bubbling
    }
}, true); // Use capture phase for reliability

// --- FocusOut/Blur Handler (Finalizes Edit when focus is lost) ---
document.addEventListener('focusout', (e) => {
    // Check if the element losing focus is an active, editable title span
    if (e.target && e.target.classList.contains('note-title-text') && e.target.contentEditable === "true") {
        const titleSpan = e.target;
        const noteId = titleSpan.closest('.note-title').dataset.id;
        
        finalizeTitleEdit(titleSpan, noteId);
        // Focus will go where the user clicked, or back to the list if they alt-tabbed.
    }
}, true);

// --- List Navigation Handler ---
notesList.addEventListener('keydown', (e) => {
    const focusableTitles = Array.from(notesList.querySelectorAll('.note-title'));
    if (focusableTitles.length === 0 || document.activeElement !== notesList) return;

    let currentIndex = focusableTitles.findIndex(li => li.dataset.id === activeNoteId);

    if (e.key === 'ArrowUp') {
        e.preventDefault();
        const newIndex = currentIndex > 0 ? currentIndex - 1 : focusableTitles.length - 1;
        selectNote(focusableTitles[newIndex].dataset.id);
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const newIndex = currentIndex < focusableTitles.length - 1 ? currentIndex + 1 : 0;
        selectNote(focusableTitles[newIndex].dataset.id);
    } else if (e.key === 'Enter' && activeNoteId !== 'new') {
        e.preventDefault();
        contentInput.focus(); // Move focus to memo area
    } else if (e.key === 'Delete' && activeNoteId !== 'new') {
        e.preventDefault();
        deleteActiveNote();
    }
});

// --- Search Input Handlers ---
searchInput.addEventListener('input', filterNotes);

searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        e.preventDefault();
        searchInput.value = '';
        filterNotes();
    } else if (e.key === 'Enter') {
        e.preventDefault();
        notesList.focus();
    }
});

// --- Memo Input Handlers ---
contentInput.addEventListener('input', autoSaveHandler);

contentInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        e.preventDefault();
        notesList.focus(); // Shift+Tab equivalent
    } else if (e.key === 'Delete' && activeNoteId !== 'new' && contentInput.value.length === 0) {
        // Option to delete note if memo is empty and delete is pressed
        e.preventDefault();
        deleteActiveNote();
    }
});

// =====================================================================
// == EVENT LISTENERS (CLICKS & MESSAGING) =============================
// =====================================================================

newNoteBtn.addEventListener('click', newNoteState);
deleteNoteBtn.addEventListener('click', deleteActiveNote);
clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    filterNotes();
    notesList.focus();
});

// Clicking empty space in the list section starts a new note
notesListSection.addEventListener('click', (e) => {
    if (e.target.id === 'notes-list-section' || e.target.id === 'notes-list') {
        selectNote('new');
    }
});

// Message Listener from Background Script for Focus
browser.runtime.onMessage.addListener((message) => {
    if (message.command === "TAKE_INTERNAL_FOCUS") {
        notesList.focus();
        return Promise.resolve({response: "Focus set"});
    }
});


// =====================================================================
// == DRAG & DROP AND SPLITTER LOGIC (Unchanged) ========================
// =====================================================================

// --- Drag and Drop Logic ---
let dragEl = null;

notesList.addEventListener('dragstart', (e) => {
    dragEl = e.target.closest('.note-title');
    e.dataTransfer.effectAllowed = 'move';
});

notesList.addEventListener('dragover', (e) => {
    e.preventDefault();
    const target = e.target.closest('.note-title');
    if (target && target !== dragEl) {
        const rect = target.getBoundingClientRect();
        const next = (e.clientY - rect.top) / rect.height > 0.5;
        notesList.insertBefore(dragEl, next && target.nextSibling || target);
    }
});

notesList.addEventListener('drop', (e) => {
    e.preventDefault();

    const newOrder = Array.from(notesList.children)
        .map(li => li.dataset.id)
        .filter(id => id);

    const reorderedNotes = newOrder.map(id => allNotes.find(n => n.id === id));
    allNotes = reorderedNotes.filter(n => n);

    saveNotes();
    filterNotes();
    dragEl = null;
});

// --- Splitter Logic ---
let isResizing = false;

splitterHandle.addEventListener('mousedown', (e) => {
    isResizing = true;
    notesContainer.style.cursor = 'ns-resize';
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
});

function handleMouseMove(e) {
    if (!isResizing) return;
    const containerRect = notesContainer.getBoundingClientRect();
    const newHeightPx = e.clientY - containerRect.top;
    const minHeight = 50;
    const maxHeight = containerRect.height - 150;
    const constrainedHeightPx = Math.min(Math.max(newHeightPx, minHeight), maxHeight);
    const newHeightPercent = (constrainedHeightPx / containerRect.height) * 100;
    document.documentElement.style.setProperty('--list-height-percent', `${newHeightPercent}%`);
    window.getSelection().removeAllRanges();
}

function handleMouseUp() {
    isResizing = false;
    notesContainer.style.cursor = 'default';
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
}

// --- Import/Export (Unchanged) ---
exportBtn.addEventListener('click', () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(allNotes, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "sidebar_notes_export_" + new Date().toISOString().slice(0, 10) + ".json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
});

importFile.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const importedNotes = JSON.parse(e.target.result);
            if (Array.isArray(importedNotes)) {
                if (confirm(`Import ${importedNotes.length} notes? This will REPLACE your existing ${allNotes.length} notes.`)) {
                    allNotes = importedNotes;
                    saveNotes();
                    loadNotes();
                    alert('Notes imported successfully!');
                }
            } else {
                alert('Import failed: File content is not a valid JSON array.');
            }
        } catch (error) {
            console.error('Error importing notes:', error);
            alert('Import failed: Could not parse file as JSON.');
        }
        importFile.value = '';
    };
    reader.readAsText(file);
});


// =====================================================================
// == INITIALIZATION ===================================================
// =====================================================================

loadNotes();