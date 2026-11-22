import styles from "./HabitLogs.module.css";
import { useState } from "react";
import { Button } from "../../UI/Button/Button";
import { Panel } from "../../UI/Panel/Panel";
import { getCurrentWeekDays } from "../../../utils/utils";
import { Note } from "../../UI/Note/Note";
import { useHabitStore, type HabitCompletion, type Habit } from "../../../store/HabitStore";
import { findActiveCompletion, findCompletionThisWeek, findCompletionOnDay, canAddCompletion, canRemoveCompletion, formatDate, getToday, parseDate } from "../../../utils/utils";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircle, faEraser, faPen } from "@fortawesome/free-solid-svg-icons";
import { HabitForm } from "../HabitForm/HabitForm";
import type { Frequency } from "../../../game/constants";
import { showToast } from "../../UI/Toast/Toast";

const DAYS_OF_THE_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function HabitLogs() {
  const habits = useHabitStore((state) => state.habits);
  const completions = useHabitStore((state) => state.completions);
  const deleteHabit = useHabitStore((state) => state.deleteHabit);

  const toggleCompleted = useHabitStore((state) => state.toggleCompleted);
  const currentWeekDays = getCurrentWeekDays();
  const today = getToday();
  
  const [selectedDay, setSelectedDay] = useState(today);
  const [selectedList, setSelectedList] = useState("Daily")

  const dailyHabitCount = habits.filter((habit) => habit.frequency === "Daily").length;
  const weeklyHabitCount = habits.filter((habit) => habit.frequency === "Weekly").length;

  // which note currently shows its add form (only one at a time)
  const [openFormId, setOpenFormId] = useState<string | null>(null);

  // the habit that is currently being edited (its row shows the form instead)
  const [editingHabitId, setEditingHabitId] = useState<number | null>(null);

  // all daily completions for a speficic date
  const completedDailyHabits = 
    completions.filter((completion) => completion.date === selectedDay)
    .map((completion) => habits.find((habit) => habit.id === completion.habitId && habit.frequency === "Daily"))
    .filter((habit) => habit !== undefined).length;

  // all weekly completions for current week
  const completedWeeklyHabits = habits.filter(
  (habit) => habit.frequency === "Weekly" && findCompletionThisWeek(habit, completions) !== undefined).length;

	const lists: { id: Frequency; label: string, value: number}[] = [
		{ id: "Daily", label: "Daily log (+10 coins)", value: 10 },
		{ id: "Weekly", label: "Weekly log (+50 coins)", value: 50 },
		{ id: "NotSpecified", label: "Extra logs (+100 coins)", value: 100 },
	]

  //  e.g. "Completed 10.10., need effect ends 17.10."
  function getCompletionData(habit: Habit, completion: HabitCompletion | undefined): string | undefined {
    if (!completion || habit.frequency !== "Weekly") return undefined;

    const completedDate = parseDate(completion.date);
    const resetDate = new Date(completedDate);
    resetDate.setDate(completedDate.getDate() + 7);

    const completedText = `${completedDate.getDate()}.${completedDate.getMonth() + 1}.`;
    const resetText = `${resetDate.getDate()}.${resetDate.getMonth() + 1}.`;

    return `Completed ${completedText}, need effect ends ${resetText}`;
  }

  const handleDeleteHabit = (id: number) => {
    try {
      deleteHabit(id);
      showToast({ title: "Habit deleted successfully!", type: "success"})
    } catch {
      showToast({ title: "Failed to delete habit...", type: "error"})
    }
  };

  return (    
    <>
      <div className={styles.currentWeekHeader}>
        {DAYS_OF_THE_WEEK.map((d, i) => {
          const dayKey = formatDate(currentWeekDays[i]);
          return (
            <div
              key={d}
              className={dayKey === selectedDay ? styles.currentDate : styles.date}
              onClick={() => setSelectedDay(dayKey)}
            >
              <div className={styles.dayText}>{d}</div>
              <div className={styles.dayNumber}>{currentWeekDays[i].getDate()}</div>
              {dayKey === today && <div className={styles.dot}><FontAwesomeIcon icon={faCircle}></FontAwesomeIcon></div>}
            </div>
          );
        })}
      </div>
        
      <Panel className={styles.habitPanel}>
        <div className={styles.noteStack}>
          {lists.map((list) => (
            <div
              key={list.id}
              className={`${styles.stackItem} ${selectedList === list.id ? styles.frontNote : ""}`}
            >
              <Note title={list.label}>
                <div className={styles.habitList}>
                  <div className={styles.noteSelector}>
                    <input
                      id={list.id}
                      type="radio" 
                      className={styles.select}
                      checked={selectedList === list.id}
                      onClick={() => setSelectedList(list.id)}>
                    </input>

                    <label htmlFor={list.id}></label>
                  </div>


                  {habits.filter((habit) => habit.frequency === list.id).map((habit) => {
                    // the tick for the selected day (weekly habits stay ticked for that whole Monday-Sunday week)
                    const completion = findCompletionOnDay(habit, selectedDay, completions);

                    // the need effect can outlast the tick, so the info comes from the latest active completion
                    const completionData = getCompletionData(habit, findActiveCompletion(habit, completions));

                    if (editingHabitId === habit.id) {
                      return <HabitForm key={habit.id} frequency={list.id} habit={habit} onCancel={() => setEditingHabitId(null)} />;
                    }

                    return (
                      <div key={habit.id} className={styles.habitRow}>

                        <span className={`${styles.needTitle} ${habit.need}`}><span>{habit.need}</span></span>

                        <span data-tooltip={completionData} className={completion ? styles.completed : undefined}>
                          <span className={styles.habitTitle}>{habit.title}</span>
                        </span>

                        <input
                          className={styles.input}
                          type="checkbox"
                          checked={completion !== undefined}
                          disabled={completion ? !canRemoveCompletion(completion) : !canAddCompletion(habit, selectedDay, completions)}
                          onChange={() => toggleCompleted(habit.id, selectedDay)}
                        />

                        <Button variant="ghost" onClick={() => { setOpenFormId(null); setEditingHabitId(habit.id); }}>
                          <FontAwesomeIcon icon={faPen} />
                        </Button>

                        <Button variant="ghost" onClick={() => handleDeleteHabit(habit.id)}>
                          <FontAwesomeIcon icon={faEraser} />
                        </Button>
                      </div>
                    );
                  })}

                  {openFormId === list.id &&
                    <HabitForm frequency={list.id} onCancel={() => setOpenFormId(null)} />
                  }

                  {openFormId === null  &&
                    <Button variant="ghost" onClick={() => { setEditingHabitId(null); setOpenFormId(list.id); }}>
                      Add new habit<FontAwesomeIcon icon={faPen}/>
                    </Button>
                  }

                  <div className={styles.noteFooter}>
                    {list.id == "Daily" && <span>Coins earned: {completedDailyHabits * lists[0].value}</span>}
                    {list.id == "Weekly" && <span>Coins earned: {completedDailyHabits * lists[1].value}</span>}

                    {list.id == "Daily" && <span>Completed: {completedDailyHabits} / {dailyHabitCount}</span>}
                    {list.id == "Weekly" && <span>Completed: {completedWeeklyHabits} / {weeklyHabitCount}</span>} 
                  </div>
                </div>
              </Note>
            </div>
          ))}
        </div>

        <Note title="Summary">
          <div className={styles.summary}>
            <span>Daily habits completed: <span className={styles.value}>{completedDailyHabits} / {dailyHabitCount}</span></span>
            <span>Weekly habits completed: <span className={styles.value}>{completedWeeklyHabits} / {weeklyHabitCount}</span></span>
            <span>Total coins earned: <span className={styles.value}>{completedDailyHabits * lists[0].value + completedDailyHabits * lists[1].value}</span></span>
          </div>
        </Note>
      </Panel>
    </>
  );
}
