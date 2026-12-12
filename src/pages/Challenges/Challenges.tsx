import styles from "./Challenges.module.css"
import { ChallengeCard } from "../../components/Challenges/ChallengeCard/ChallengeCard";
import { ChallengeForm } from "../../components/Challenges/ChallengeForm/ChallengeForm";
import { useChallengesStore } from "../../store/ChallengeStore";
import { useState } from "react";
import { Modal } from "../../components/UI/Modal/Modal";

export function Challenges() {
  const challenges = useChallengesStore((state) => state.challenges);

  const [editingChallengeId, setEditingChallengeId] = useState<string | null>(null); 
  
  return (
    <div className={styles.challengesContainer}>
      <h1>Challenges</h1>
        <div className={styles.cardList}>

          {challenges.map((challenge) => 
            <ChallengeCard key={challenge.id} challenge={challenge} onEdit={() => setEditingChallengeId(challenge.id)}/>
          )}
        </div>

        {challenges.map((challenge) => challenge.id === editingChallengeId &&
          <Modal title={"Challenge: " + challenge.title} onClose={() => setEditingChallengeId(null)} > 
            <ChallengeForm challenge={challenge} onCancel={() => setEditingChallengeId(null)}/>
          </Modal>
        )
      }
    </div>
  );
}