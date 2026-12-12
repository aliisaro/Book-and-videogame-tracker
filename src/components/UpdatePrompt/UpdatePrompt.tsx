import styles from "./UpdatePrompt.module.css";
import { Button } from "../UI/Button/Button";
import { Panel } from "../UI/Panel/Panel";
import { useRegisterSW } from 'virtual:pwa-register/react'

export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('Service worker registered: ' + r)
    },
    onRegisterError(error) {
      console.log('Service worker registration error', error)
    },
  })

  if (!needRefresh) return null;

  return (
      <div className={styles.prompt}>
        <Panel>
          <div>
            <span>New version available</span>
            
            <div className={styles.buttons}>
              <Button size="small" onClick={() => updateServiceWorker(true)}>Update</Button>
              <Button size="small" variant="ghost" onClick={() => setNeedRefresh(false)}>Close</Button>
            </div>
          </div>
        </Panel>
      </div>
  );
}
