import styles from "./LibraryBrowser.module.css";
import { SearchBar } from "../../components/UI/SearchBar/SearchBar";
import { Modal } from "../../components/UI/Modal/Modal";
import { Panel } from "../../components/UI/Panel/Panel";
import { useState } from "react";
import { useLibraryStore, type NewLibraryItem } from "../../store/LibraryStore";
import { bookGenres, gameGenres, type MediaType } from "../../store/LibraryStore";
import { LibraryItemCard } from "../../components/LibraryItem/LibraryItemCard";
import { Pagination } from "../../components/UI/Pagination/Pagination";
import { LibraryItemForm } from "../../components/LibraryItem/LibraryItemForm";
import { LibraryItemPreview } from "../../components/LibraryItem/LibraryItemPreview";
import { showToast } from "../../components/UI/Toast/showToast";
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
  description?: string;
  first_publish_year?: number;
};

type SearchResult = {
  externalId: string;
  coverUrl: string;
  title: string;
  creator: string;
  mediaType: MediaType;
  description: string;
  year: number | null;
};

// books come from Open Library (no API key needed)
async function searchBooks(term: string): Promise<SearchResult[]> {
  const response = await fetch(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(term)}&limit=10&fields=key,title,author_name,cover_i,description,first_publish_year`,
  );
  const data = await response.json();
  return data.docs.map(
    (doc: OpenLibraryDoc): SearchResult => ({
      externalId: doc.key,
      coverUrl: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : "",
      title: doc.title,
      creator: doc.author_name?.join(", ") ?? "Unknown",
      mediaType: "Book",
      description: doc.description ?? "",
      year: doc.first_publish_year ?? null,
    }),
  );
}

export function Library() {
  // ---------- store ----------
  const libraryItems = useLibraryStore((state) => state.libraryItems);
  const addLibraryItem = useLibraryStore((state) => state.addLibraryItem);

  // ---------- state ----------
  const [section, setSection] = useState("Books");
  const [currentStatus, setCurrentStatus] = useState("All");
  const [genre, setGenre] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  
  // the results remember which tab they were searched on; null until the first search
  const [searchResults, setSearchResults] = useState<{ mediaType: MediaType; items: SearchResult[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // ---------- derived data ----------
  const mediaType: MediaType = section === "Books" ? "Book" : "Videogame";
  const genres = section === "Books" ? bookGenres : gameGenres;

  const itemsByExternalId = new Map(libraryItems.map((item) => [item.externalId, item]));
  const filteredLibrary = libraryItems.filter((item) => item.mediaType === mediaType && 
    (currentStatus === "All" || item.status === currentStatus) &&
    (genre === "All" || item.genre === genre),
  );

  const [selectedItem, setSelectedItem] = useState<NewLibraryItem | null>(null);
  const selectedLibraryItem = selectedItem && itemsByExternalId.get(selectedItem.externalId);

  // results show while there's text in the search box and they're for this tab; clearing the box shows the library again
  const showSearchResults = searchTerm.trim() !== "" && searchResults?.mediaType === mediaType;
  const shownItems = showSearchResults ? searchResults.items : filteredLibrary;

  // ---------- Pagination ----------
  const itemsPerPage = 9;
  const totalPages = Math.ceil(shownItems.length / itemsPerPage);
  const page = Math.min(currentPage, Math.max(totalPages, 1));
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedItems = shownItems.slice(startIndex,startIndex + itemsPerPage);

  // ---------- search ----------
  function changeFilter(change: () => void) {
    change();
    setCurrentPage(1); // a new filter or search starts from the first page
  }

  async function handleSearch() {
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

  // ---------- handlers ----------
  const handleAddToLibrary = async (item: NewLibraryItem) => {
    try {
      // search results have no game developer, so look it up for games
      const creator = item.mediaType === "Videogame"
        ? await fetchGameDeveloper(item.externalId).catch(() => "Unknown")
        : item.creator;
      addLibraryItem({ ...item, creator });
      showToast({ title: "Added to your library!", type: "success" });
    } catch (error) {
      console.error(error);
      showToast({ title: "Failed adding to library...", type: "error" });
    }
  };

  return (
      <div className={styles.libraryContainer}>
        <div className={styles.libraryHeader}>
          <h1>Library</h1>
          <div className={styles.librarySections}>
            {sections.map((sectionName) => (
              <label key={sectionName} className={styles.sectionRadio}>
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
        </div>

        <SearchBar
          placeholder="Type the title or creator..."
          searchTerm={searchTerm}
          onChange={(value) => changeFilter(() => setSearchTerm(value))}
          onSubmit={handleSearch}
        />

        <Panel className={styles.libraryPanel}>
          {showSearchResults ?  (
            <h3>Search results</h3> 
          ) : (
              <div className={styles.filters}>
                <div className={styles.libraryStatusLabels}>
                  {Object.entries(STATUS).map(([value, label]) => (
                    <label key={value} className={styles.statusRadio}>
                      <input
                        type="radio"
                        name="status"
                        value={value}
                        checked={currentStatus === value}
                        onClick={() => changeFilter(() => setCurrentStatus(value))}
                      />
                      <span className={styles.statusName}>{label}</span>
                    </label>
                  ))}
                </div>

                <select
                  value={genre}
                  onChange={(e) => changeFilter(() => setGenre(e.target.value))}
                >
                  <option value="All">All genres</option>
                  {genres.map((genreOption) => (
                    <option key={genreOption} value={genreOption}>
                      {genreOption}
                    </option>
                  ))}
                </select>
              </div>
            )
          }

          <div className={styles.libraryItems}>
            {isLoading ? (
              <span>Loading...</span>
            ) : (
              paginatedItems.map((item) => {
                // a search result may already be in the library; a library item always is
                const libraryItem = itemsByExternalId.get(item.externalId);

                return (
                  <LibraryItemCard
                    key={item.externalId}
                    coverUrl={item.coverUrl}
                    status={libraryItem?.status}
                    onClick={() => setSelectedItem(item)}
                    onAdd={ libraryItem ? undefined : () => handleAddToLibrary(item)}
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
        </Panel>

        {selectedItem && (
          <Modal title={selectedItem.title} onClose={() => setSelectedItem(null)}>
            {selectedLibraryItem
              ? <LibraryItemForm item={selectedLibraryItem} />
              : <LibraryItemPreview item={selectedItem} onAdd={() => handleAddToLibrary(selectedItem)} />}
          </Modal>
        )}
      </div>
  );
}
