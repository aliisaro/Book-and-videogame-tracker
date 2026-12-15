import styles from "./Challenges.module.css"
import { ChallengeCard } from "../../components/Challenges/ChallengeCard/ChallengeCard";
import { ChallengeForm } from "../../components/Challenges/ChallengeForm/ChallengeForm";
import { useChallengesStore } from "../../store/ChallengeStore";
import { useState } from "react";
import { Modal } from "../../components/UI/Modal/Modal";
import { Button } from "../../components/UI/Button/Button";
import { RadioGroup } from "../../components/UI/Radio/RadioGroup";
import { useLibraryStore } from "../../store/LibraryStore";
import { getChallengeProgress, getToday } from "../../utils/utils";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus } from "@fortawesome/free-solid-svg-icons";

const Sections = ["All", "Active", "Expired", "Completed"];

export function Challenges() {
  const challenges = useChallengesStore((state) => state.challenges);
  const libraryItems = useLibraryStore((state) => state.libraryItems);

  const [currentSection, setCurrentSection] = useState("All");
  const [editingChallengeId, setEditingChallengeId] = useState<string | null>(null); 
  const [openForm, setOpenForm] = useState(false); 

  const filteredChallenges = challenges.filter((challenge) =>
    (currentSection === "All") ||
    (currentSection === "Active" &&
      getChallengeProgress(libraryItems, challenge) < 100 &&
      (!challenge.startDate || challenge.startDate <= getToday()) &&
      (!challenge.endDate || challenge.endDate >= getToday())) ||
    (currentSection === "Expired" && challenge.endDate && challenge.endDate < getToday()) ||
    (currentSection === "Completed" && getChallengeProgress(libraryItems, challenge) === 100)
  );

  return (
    <div className={styles.challengesContainer}>

      <div className={styles.header}>
        <h1>Challenges</h1>
        
        <RadioGroup
          options={Sections} 
          current={currentSection} 
          onChange={(section) => setCurrentSection(section)} 
        />
      </div>

      <div className={styles.cardList}>
        {filteredChallenges.map((challenge) => 
          <ChallengeCard key={challenge.id} challenge={challenge} onEdit={() => setEditingChallengeId(challenge.id)}/>
        )}
      </div>

      {challenges.map((challenge) => challenge.id === editingChallengeId &&
        <Modal title={"Challenge: " + challenge.title} onClose={() => setEditingChallengeId(null)} > 
          <ChallengeForm challenge={challenge} />
        </Modal>
        )
      }

      {openForm &&
        <Modal title="Create new challenge" onClose={() => setOpenForm(false)}>
          <ChallengeForm />
        </Modal>
      }

      <div className={styles.button}>
        <Button onClick={() => setOpenForm(true)}><FontAwesomeIcon icon={faPlus} /> New challenge</Button>
      </div>
    </div>
  );
}