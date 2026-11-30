import styles from "./SearchBar.module.css"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";

type SearchBarProps = {
  placeholder: string;
  searchTerm: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function SearchBar({ placeholder = "Search...", searchTerm, onChange, onSubmit} : SearchBarProps) {
  
  return (
    <form 
      className={styles.searchBar} 
      onSubmit={(event) => { event.preventDefault(); onSubmit();}}
    >
      <input
        type="text"
        value={searchTerm}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      >
        
      </input>
      
      <button><FontAwesomeIcon icon={faMagnifyingGlass} /></button>
    </form>
  );
}