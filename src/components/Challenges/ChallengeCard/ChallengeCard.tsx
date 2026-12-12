import styles from "./ChallengeCard.module.css";
import { Button } from "../../UI/Button/Button";
import { Panel } from "../../UI/Panel/Panel";
import { useChallengesStore, type Challenge } from "../../../store/ChallengeStore";
import { useLibraryStore } from "../../../store/LibraryStore";
import { useState } from "react";
import { ProgressBar } from "../../UI/ProgressBar/ProgressBar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown, faChevronUp } from "@fortawesome/free-solid-svg-icons";
import { showToast } from "../../UI/Toast/showToast";
import { getChallengeFinishedCount, getChallengeProgress } from "../../../utils/utils";

type ChallengeCardProps = {
  challenge: Challenge;
  onEdit: () => void;
}

export function ChallengeCard({ challenge, onEdit } : ChallengeCardProps) {
  const libraryItems = useLibraryStore((state) => state.libraryItems);
  const updateChallenge = useChallengesStore((state) => state.updateChallenge);
  
  const [isExpanded, setIsExpanded] = useState(false)

  const handleToggleActivate = () => {
    if (!challenge.active && !challenge.startDate || !challenge.endDate) {
      showToast({ title: "Please set a start and end date before activating this challenge.", type: "warning" });
      return;
    }

    if (!challenge.active) {
      updateChallenge(challenge.id, { active: !challenge.active })
      showToast({ title: "Challenge activated!", type: "success" });
    } else {
      updateChallenge(challenge.id, { active: !challenge.active })
      showToast({ title: "Challenge deactivated!", type: "success" });
    }
  };

  return (
    <Panel variant="frosted">
      <div key={challenge.id} className={styles.card}>
        <h2>
          {challenge.title}   
          <span> ({getChallengeFinishedCount(libraryItems, challenge)} / {challenge.goal})</span>
        </h2>
        
        <div className={styles.buttons}> 
          <Button 
            type="button" 
            variant="ghost" 
            active={challenge.active}
            onClick={() => handleToggleActivate()}
            >
            {!challenge.active ? "Activate" : "Deactivate"}
          </Button>

          <Button size="small" onClick={onEdit}>Edit</Button>

          <Button size="small" variant="ghost" onClick={() => setIsExpanded(!isExpanded)}> 
            {isExpanded ? <FontAwesomeIcon icon={faChevronUp} />: <FontAwesomeIcon icon={faChevronDown} />}
          </Button>
        </div>

        <div className={styles.progressBar}>
          <ProgressBar value={getChallengeProgress(libraryItems, challenge)}></ProgressBar>
        </div>

        {isExpanded && 
          <div className={styles.cardContent}>
            <label>Start date:  </label>
            <span>{challenge.startDate}</span>
              
            <label>End date:  </label>
            <span>{challenge.endDate}</span>
          </div>
        }
      </div> 
    </Panel>
  );
}