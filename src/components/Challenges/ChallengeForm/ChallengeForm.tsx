import styles from "./ChallengeForm.module.css";
import { useState } from "react";
import { Button } from "../../UI/Button/Button";
import { useChallengesStore, type Challenge } from "../../../store/ChallengeStore";
import { showToast } from "../../UI/Toast/showToast";

type ChallengeFormProps = {
  challenge?: Challenge;
  onCancel: () => void;
}

export function ChallengeForm({ challenge, onCancel }: ChallengeFormProps) {
  const updateChallenge =  useChallengesStore((state) => state.updateChallenge);

  const [challengeStartDate, setChallengeStartDate] = useState(challenge?.startDate ?? "");
  const [challengeEndDate, setChallengeEndDate] = useState(challenge?.endDate ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    if (challenge) {
      e.preventDefault();
      updateChallenge(challenge.id, { startDate: challengeStartDate || null, endDate: challengeEndDate || null});
      showToast({ title: "Challenge updated!", type: "success" });
    }

    onCancel();
  };

  return (
    <form className={styles.challengeForm} onSubmit={handleSubmit}>
      
      <label> Start date: </label>

      <input 
        required
        type="date"
        value={challengeStartDate}
        onChange={(e) => setChallengeStartDate(e.target.value)}
      />

      <label> End date: </label>

      <input 
        required
        type="date"
        value={challengeEndDate}
        onChange={(e) => setChallengeEndDate(e.target.value)}
      />

      <div className={styles.buttons}>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
