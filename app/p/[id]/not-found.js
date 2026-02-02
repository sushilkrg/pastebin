import styles from "./paste.module.css";

export default function NotFound() {
  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <h1 className={styles.title}>Paste Not Found</h1>
        <p style={{ fontSize: "1.2rem", color: "#666", marginBottom: "2rem" }}>
          This paste does not exist, has expired, or has reached its view limit.
        </p>
        <a href="/" className={styles.link}>
          Create a new paste
        </a>
      </main>
    </div>
  );
}
