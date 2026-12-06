# Task 3: To-Do Web App (Daybook)

An interactive to-do list for managing daily tasks, built with HTML5, CSS3 and vanilla JavaScript. Tasks are split into a Pending list and a Completed list.

## How to run
Open `index.html` in any modern browser.

## Features
- Input field and **Add Task** button; new tasks appear immediately in Pending Tasks
- Checkbox toggle to mark a task complete, which moves it to Completed Tasks (and back)
- **Edit** button for inline editing (Save or Enter to confirm, Cancel or Esc to back out)
- **Delete** button that permanently removes a task from either list
- Task count above each list: "X pending" and "Y completed"
- Timestamp on each task showing when it was added and when it was completed
- Tasks persist across page refreshes using localStorage
- Friendly empty-state messages when a list has no items
- Light and dark themes that follow the device setting

## Implementation notes
- The app keeps an array of task objects (`id`, `text`, `createdAt`, `completedAt`) and re-renders both lists from it after every change.
- Task text is inserted with `textContent`, never `innerHTML`, so typed text cannot inject markup.
- The first visit shows three example tasks. Delete them to start fresh.

## Files
- `index.html` – page structure
- `style.css` – layout and theme
- `script.js` – task logic and localStorage
- `screenshots/` – screenshots of the working app
