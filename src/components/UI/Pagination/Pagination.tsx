import styles from "./Pagination.module.css";
import { Button } from "../Button/Button";
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
	const handleClick = (page: number) => {
		if (page > 0 && page <= totalPages) {
			onPageChange(page);
		}
	};
 
	if (totalPages < 1) return null;

	return (
    <div className={styles.paginationContainer}>
      <Button
        size="small"
        disabled={currentPage === 1}  
        onClick={() => handleClick(currentPage - 1)}>
        Prev
      </Button>

      {Array.from({ length: totalPages }, (_, index) => (
        <Button
          size="small"
          key={index + 1}
          onClick={() => handleClick(index + 1)}
          disabled={currentPage === index + 1}
        >
          {index + 1}
        </Button>
      ))}

      <Button 
        size="small"
        disabled={currentPage === totalPages} 
        onClick={() => handleClick(currentPage + 1)}>
        Next
      </Button>
    </div>
  );
}