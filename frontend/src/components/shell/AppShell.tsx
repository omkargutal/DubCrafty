import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { MainNav } from "./MainNav";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./AppShell.module.css";

/**
 * M1 shell: skip link, top bar (logo + theme control) and the main landmark.
 * Navigation, the stepper, job bar and toasts arrive in M3 with the Projects screens.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className={styles.top}>
        <div className={styles.inner}>
          <Link href="/" className={styles.logo} aria-label="DubCrafty home">
            <BrandMark />
            <span className={styles.wordmark}>
              Dub<em>Crafty</em>
            </span>
          </Link>
          <MainNav />
          <div className={styles.right}>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={styles.main}>
        {children}
      </main>
    </>
  );
}
