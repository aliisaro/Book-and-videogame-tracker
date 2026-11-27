import styles from "./LibraryBrowser.module.css";
import { Button } from "../../components/UI/Button/Button";
import { Modal } from "../../components/UI/Modal/Modal";
import { Panel } from "../../components/UI/Panel/Panel";
import { useState } from "react";
import { useLibraryStore } from "../../store/LibraryStore";
import { bookGenres, gameGenres, type MediaType } from "../../store/LibraryStore";
import { LibraryItemCard } from "../../components/Library/LibraryItemCard/LibraryItemCard";
import { Pagination } from "../../components/UI/Pagination/Pagination";
import { EditLibraryItemForm } from "../../components/Library/EditLibraryItemForm/EditLibraryItemForm";
import { showToast } from "../../components/UI/Toast/Toast";
import { confirmDialog } from "../../components/UI/ConfirmDialog/ConfirmDialog";
import { searchGames, fetchGameDeveloper } from "../../services/gameBrain";

// ---------- constants ----------
const STATUS = {
  All: "All",
  NotStarted: "Not started",
  Started: "Started",
  Finished: "Finished",
};

const sections = ["Books", "Videogames"];

// what the Open Library search returns
type OpenLibraryDoc = {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
};

type SearchResult = {
  externalId: string;
  coverUrl: string;
  title: string;
  creator: string;
  mediaType: MediaType;
};

// books come from Open Library (no API key needed)
async function searchBooks(term: string): Promise<SearchResult[]> {
  const response = await fetch(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(term)}&limit=10&fields=key,title,author_name,cover_i`,
  );
  const data = await response.json();
  return data.docs.map(
    (doc: OpenLibraryDoc): SearchResult => ({
      externalId: doc.key,
      coverUrl: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : "",
      title: doc.title,
      creator: doc.author_name?.join(", ") ?? "Unknown",
      mediaType: "Book",
    }),
  );
}

export function Library() {
  // ---------- store ----------
  const libraryItems = useLibraryStore((state) => state.libraryItems);
  const addLibraryItem = useLibraryStore((state) => state.addLibraryItem);
  const deleteLibraryItem = useLibraryStore((state) => state.deleteLibraryItem);

  // ---------- state ----------
  const [section, setSection] = useState("Books");
  const [currentStatus, setCurrentStatus] = useState("All");
  const [genre, setGenre] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  
  // the results remember which tab they were searched on; null until the first search
  const [searchResults, setSearchResults] = useState<{ mediaType: MediaType; items: SearchResult[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const editingItem = libraryItems.find((item) => item.id === editingItemId);

  // ---------- derived data ----------
  const mediaType: MediaType = section === "Books" ? "Book" : "Videogame";
  const genres = section === "Books" ? bookGenres : gameGenres;

  const itemsByExternalId = new Map(libraryItems.map((item) => [item.externalId, item]));
  const filteredLibrary = libraryItems.filter((item) => item.mediaType === mediaType && 
    (currentStatus === "All" || item.status === currentStatus) &&
    (genre === "All" || item.genre === genre),
  );

  // results show while there's text in the search box and they're for this tab; clearing the box shows the library again
  const showSearchResults = searchTerm.trim() !== "" && searchResults?.mediaType === mediaType;
  const shownItems = showSearchResults ? searchResults.items : filteredLibrary;

  // ---------- Pagination ----------
  const itemsPerPage = 50;
  const totalPages = Math.ceil(shownItems.length / itemsPerPage);
  const page = Math.min(currentPage, Math.max(totalPages, 1));
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedItems = shownItems.slice(startIndex,startIndex + itemsPerPage);

  // ---------- search ----------
  function changeFilter(change: () => void) {
    change();
    setCurrentPage(1); // a new filter or search starts from the first page
  }

  async function handleSearch(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // a form submit would otherwise reload the page
    const term = searchTerm.trim();
    if (!term || isLoading) return;

    // matching titles already in the library come first
    const lowercaseTerm = term.toLowerCase();
    const libraryMatches = libraryItems.filter((item) => item.mediaType === mediaType && item.title.toLowerCase().includes(lowercaseTerm));
    const libraryIds = new Set(libraryMatches.map((item) => item.externalId));

    setIsLoading(true);
    setCurrentPage(1);
    try {
      const apiItems = mediaType === "Book" ? await searchBooks(term) : await searchGames(term);
      // then the API results, minus the ones already shown from the library
      setSearchResults({ mediaType, items: [...libraryMatches, ...apiItems.filter((item) => !libraryIds.has(item.externalId))] });
    } catch (error) {
      // e.g. the GameBrain daily limit is reached: the library matches are still shown
      console.error(error);
      setSearchResults({ mediaType, items: libraryMatches });
      showToast({ title: "Online search unavailable", type: "warning" });
    } finally {
      setIsLoading(false);
    }
  }

  // ---------- library actions ----------
  const handleAddToLibrary = async (externalId: string, coverUrl: string, title: string, creator: string, type: MediaType) => {
    try {
      // search results have no developer, so look it up for games
      const developer = type === "Videogame"
        ? await fetchGameDeveloper(externalId).catch(() => "Unknown")
        : creator;
      await addLibraryItem({ externalId, coverUrl, title, creator: developer, mediaType: type });
      showToast({ title: "Added to your library!", type: "success" });
    } catch (error) {
      console.error(error);
      showToast({ title: "Failed adding to library...", type: "error" });
    }
  };

  const handleDeleteFromLibrary = async (id: string) => {
    try {
      const ok = await confirmDialog({title: "Delete item", message: "Are you sure you want to delete this from your library?", confirmLabel: "Delete"});
      if (!ok) return;
      await deleteLibraryItem(id);
      showToast({ title: "Item deleted from library!", type: "success" });
    } catch (error) {
      console.error(error);
      showToast({ title: "Failed deleting item from library...",type: "error"});
    }
  };

  return (
    <Panel className={styles.libraryContainer}>
      <div className={styles.libraryNav}>
        {sections.map((sectionName) => (
          <label key={sectionName} className={styles.radio}>
            <input
              type="radio"
              name="section"
              checked={section === sectionName}
              onChange={() => changeFilter(() => { setSection(sectionName); setGenre("All")})}
            />
            <span className={styles.sectionName}>{sectionName}</span>
          </label>
        ))}
      </div>

      <div className={styles.libraryTop}>
        <form className={styles.searchAndGenre} onSubmit={handleSearch}>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => changeFilter(() => setSearchTerm(e.target.value))}
            placeholder="Type the title of the item..."
          />

          <Button>Search</Button>

          <select
            value={genre}
            onChange={(e) => changeFilter(() => setGenre(e.target.value))}
            aria-label="Change genre"
          >
            <option value="All">All genres</option>
            {genres.map((genreOption) => (
              <option key={genreOption} value={genreOption}>
                {genreOption}
              </option>
            ))}
          </select>
        </form>

        <div className={styles.statusButtons}>
          {Object.entries(STATUS).map(([value, label]) => (
            <Button
              key={value}
              active={currentStatus === value}
              color="secondary"
              onClick={() => changeFilter(() => setCurrentStatus(value))}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <div className={styles.libraryItems}>
        {isLoading ? (
          <span>Loading...</span>
        ) : (
          paginatedItems.map((entry) => {
            // a search result may already be in the library; a library item always is
            const libraryItem = itemsByExternalId.get(entry.externalId);

            return (
              <LibraryItemCard
                key={entry.externalId}
                title={entry.title}
                coverUrl={entry.coverUrl}
                status={libraryItem?.status}
                onClick={libraryItem ? () => setEditingItemId(libraryItem.id) : undefined}
                onAdd={ libraryItem ? undefined : () => handleAddToLibrary(entry.externalId, entry.coverUrl, entry.title, entry.creator, entry.mediaType)}
                onDelete={libraryItem ? () => handleDeleteFromLibrary(libraryItem.id): undefined}
              />
            );
          })
        )}
      </div>

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {editingItem && (
        <Modal title={`Edit ${editingItem.title}`} onClose={() => setEditingItemId(null)}>
          <EditLibraryItemForm item={editingItem} />
        </Modal>
      )}
    </Panel>
  );
}
