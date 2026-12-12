import styles from "./StreakCalendar.module.css";
import { Button } from "../UI/Button/Button";
import { Panel } from "../UI/Panel/Panel";
import { getWeekNumber, getCurrentWeekDays, getToday, getStreak, formatDate, getBestStreakDate } from "../../utils/utils";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight, faXmark, faSnowflake, faFire } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import { useStreakStore } from "../../store/StreakStore";
import { getBestStreak } from "../../utils/utils";

const DAYS_OF_THE_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type StreakCalendarProps = {
  selectedDay: string;
  onSelectDay: (day: string) => void;
}

export function StreakCalendar({ selectedDay, onSelectDay }: StreakCalendarProps) {
  const [weeksAgo, setWeeksAgo] = useState(0); // 0 = this week, 1 = last week, ...
  const currentWeekDays = getCurrentWeekDays(weeksAgo);
  const monthYear = currentWeekDays[3].toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  
  const today = getToday();
  const daysRead = useStreakStore((state) => state.daysRead);
  const toggleReadDay = useStreakStore((state) => state.toggleReadDay);
  const freezesBalance = useStreakStore((state) => state.freezesBalance);
  const frozenDays = useStreakStore((state)  => state.frozenDays)
  const spendFreeze = useStreakStore((state) => state.spendFreeze);
  const canSpendFreeze = !daysRead.includes(today) && !frozenDays.includes(today) && freezesBalance > 0;

  return (
    <Panel variant="frosted">
      <div className={styles.calendarContainer}>
        <div className={styles.topRow}>
          <div>
            <h2 className={styles.monthYear}>{monthYear}</h2>
            <span className={styles.week}>Week {getWeekNumber(currentWeekDays[0])}</span>
          </div>

          <div className={styles.buttons}>
            <Button size="small" onClick={() => setWeeksAgo(weeksAgo + 1)}><FontAwesomeIcon icon={faChevronLeft} /></Button>
            <Button size="small" onClick={() => setWeeksAgo(weeksAgo - 1)}><FontAwesomeIcon icon={faChevronRight} /></Button>
          </div>
        </div>

        <div className={styles.middleRow}>
          <div className={styles.card}>
            <span className={styles.title}>Reading streak</span>
            <div>
              <span className={styles.number}>{getStreak(daysRead, frozenDays)}</span>
              <span className={styles.unit}>days</span>
            </div>
          </div>

          <div className={styles.card} data-tooltip={getBestStreakDate(daysRead, frozenDays)}>
            <span className={styles.title}>Best streak</span>
            <div>
              <span className={styles.number}>{getBestStreak(daysRead, frozenDays)}</span>
              <span className={styles.unit}>days</span>
            </div>
          </div>

          <div className={styles.card}>
            <span className={styles.title}>Freeze balance</span>
            <div>
              <span className={styles.number}>{freezesBalance}</span>
              <span className={styles.unit}>days</span>
            </div>
          </div>
        </div>

        <div className={styles.bottomRow}>
          {DAYS_OF_THE_WEEK.map((day, index) => {
            const dayKey = formatDate(currentWeekDays[index]);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={dayKey === selectedDay}
                className={`${dayKey === selectedDay ? styles.selectedDate : styles.date} ${dayKey === today ? styles.today : ""}`}
                onClick={() => onSelectDay(dayKey)}
              >
                <span className={styles.dayText}>{day}</span>
                
                <span className={styles.dayNumber}>{currentWeekDays[index].getDate()}
                  {daysRead.includes(dayKey) && (
                    <span className={styles.icon}><FontAwesomeIcon icon={faFire} /></span>
                  )}
                  
                  {frozenDays.includes(dayKey) && (
                    <span className={styles.icon}><FontAwesomeIcon icon={faSnowflake} /></span>
                  )}

                  {!daysRead.includes(dayKey) && !frozenDays.includes(dayKey) && (
                    <span className={styles.icon}><FontAwesomeIcon icon={faXmark} /></span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className={styles.readAndFreeze}>
          {selectedDay <= today && 
            <label className={styles.checkmarkContainer}>
              {selectedDay === today ? "Read today" : "Log reading"}
              <input
                type="checkbox"
                checked={daysRead.includes(selectedDay)}
                onChange={() => toggleReadDay(selectedDay)}
              />
              <div className={styles.checkmark}></div>
            </label>
          }

          {selectedDay == today && 
            <Button
              size="small" 
              className={styles.freezeButton}
              disabled={!canSpendFreeze}
              onClick={spendFreeze}
            >
              {!frozenDays.includes(today) ? "Spend freeze " : "Freeze spent "}
              <FontAwesomeIcon icon={faSnowflake} />
            </Button>
          }
        </div>
      </div>
    </Panel>
  );
}
