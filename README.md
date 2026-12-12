# Book & videogame Tracker

A personal library for tracking the books you read and the video games you play. It works in the browser and can be installed on your phone.

## Screenshots

![Dashboard](screenshots/Dashboard.png)

![Library](screenshots/Library.png)

<details>
<summary>More desktop screenshots</summary>

![Editing a library item](screenshots/EditItemForm.png)

![Notes](screenshots/Notes.png)

![Statistics](screenshots/Statistics.png)

![Challenges](screenshots/Challenges.png)

</details>

### Mobile

<p>
  <img src="screenshots/MobileDashboard.png" alt="Dashboard on mobile" width="19%">
  <img src="screenshots/MobileLibrary.png" alt="Library on mobile" width="19%">
  <img src="screenshots/MobileNotes.png" alt="Notes on mobile" width="19%">
  <img src="screenshots/MobileStatistics.png" alt="Statistics on mobile" width="19%">
  <img src="screenshots/MobileChallenges.png" alt="Challenges on mobile" width="19%">
</p>

## Features

- [x] Search for books and video games and add them to your library
- [x] Track status, progress, genre and start, finish and goal dates
- [x] Keep up to 3 current books and 3 current games on the dashboard
- [x] Reading streak calendar with streak freezes
- [x] Notes with a rich text editor, which can be linked to library items
- [x] Search, sort and pin notes
- [x] Statistics about your library
- [x] Reading challenges with progress tracking
- [x] Installable as a PWA
- [ ] Create your own challenges
- [ ] Monthly challenges and completion history
- [ ] Expandable notes
- [ ] UI/UX improvements

## Tech stack

- React and TypeScript
- React Router
- Vite
- Zustand, with data saved in the browser's local storage
- Tiptap (text editor)
- CSS Modules
- vite-plugin-pwa
- Vercel

## APIs

- [Open Library](https://openlibrary.org/developers/api) for books
- [GameBrain](https://gamebrain.co/api) for video games

## Run locally

1. Install the dependencies:

   ```bash
   npm install
   ```

2. For game search, create a `.env.local` file with your GameBrain API key:

   ```
   GAME_BRAIN_API_KEY=your_key_here
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```
