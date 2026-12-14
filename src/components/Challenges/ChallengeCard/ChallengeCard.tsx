import styles from "./ChallengeCard.module.css";
import { Button } from "../../UI/Button/Button";
import { Panel } from "../../UI/Panel/Panel";
import { useChallengesStore, type Challenge } from "../../../store/ChallengeStore";
import { useLibraryStore } from "../../../store/LibraryStore";
import { useState } from "react";
import { ProgressBar } from "../../UI/ProgressBar/ProgressBar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown, faChevronUp } from "@fortawesome/free-solid-svg-icons";
import { getChallengeFinishedCount, getChallengeProgress, getDateDifference, parseDate } from "../../../utils/utils";
import { confirmDialog } from "../../UI/ConfirmDialog/showConfirm";

type ChallengeCardProps = {
  challenge: Challenge;
  onEdit: () => void;
}

export function ChallengeCard({ challenge, onEdit } : ChallengeCardProps) {
  const libraryItems = useLibraryStore((state) => state.libraryItems);
  const deleteChallenge =  useChallengesStore((state) => state.deleteChallenge);

  const [isExpanded, setIsExpanded] = useState(false)

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({title: "Delete challenge", message: "Are you sure you want to delete this challenge?", confirmLabel: "Delete"});
    if (!ok) return;
    deleteChallenge(id);
  };

  return (
    <Panel variant="frosted">
      <div key={challenge.id} className={styles.card}>
        <h2>
          {challenge.title}

          {getChallengeProgress(libraryItems, challenge) != 100 &&
            <span>({getChallengeFinishedCount(libraryItems, challenge)} / {challenge.goal})</span>
          }

          {challenge.endDate && getDateDifference(parseDate(challenge.endDate), new Date()) === 0 &&
            <span>Expired</span>
          }

          {getChallengeProgress(libraryItems, challenge) === 100 &&
            <span>Completed</span>
          } 
        </h2>
        
        <div className={styles.buttons}> 
          <Button 
            size="small" 
            type="button" 
            onClick={() => handleDelete(challenge.id)}
            >
            Delete
          </Button>

          <Button size="small" onClick={onEdit}>Edit</Button>

          <Button size="small" variant="ghost" onClick={() => setIsExpanded(!isExpanded)}> 
            {isExpanded ? <FontAwesomeIcon icon={faChevronUp} />: <FontAwesomeIcon icon={faChevronDown} />}
          </Button>
        </div>

        <div className={styles.progressBar}>
          <ProgressBar value={getChallengeProgress(libraryItems, challenge)} />

        </div>

        {isExpanded && 
          <div className={styles.cardContent}>
            {challenge.startDate && challenge.endDate ? (
              <>
                <label>Start: {challenge.startDate}</label>
                  
                <label>End: {challenge.endDate}</label>

                <label>Days left: {getDateDifference(parseDate(challenge.endDate), new Date())}</label>
              </>
             ) : (
                <label>No deadline</label>
              )
            }
          </div>
        }
      </div> 
    </Panel>
  );
}