import styles from "./page.module.css";

export default function HomePage() {
  return (
    <section aria-labelledby="home-title">
      <h1 id="home-title">DubCrafty</h1>
      <p className={`muted ${styles.lead}`}>
        Foundation build (M1). The Dashboard and My Projects screens arrive in a later milestone.
      </p>
    </section>
  );
}
