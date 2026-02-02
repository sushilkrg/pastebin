import PasteForm from "@/components/PasteForm";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <h1 className={styles.title}>Pastebin Lite</h1>
        <p className={styles.description}>
          Create and share text pastes with optional expiry and view limits
        </p>
        <PasteForm />
      </main>
    </div>
  );
}
