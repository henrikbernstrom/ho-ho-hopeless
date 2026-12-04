import { useId } from 'react';
import { RhymeTag } from '../../inspection';
import { Button, Stamp } from '../../../shared';
import { ScanTeaser } from './ScanTeaser';
import styles from './AboutPage.module.css';

/** An invented couplet, so this page never spoils a real package. */
const SAMPLE_RHYME = "I'm wrapped with care and tied with string,\nAnd fit for nothing, not a thing.";

interface AboutPageProps {
  packageCount: number;
  onBack: () => void;
}

/** "What is this?": the premise and the three steps, reached from the desk. */
export function AboutPage({ packageCount, onBack }: AboutPageProps) {
  const headingId = useId();

  return (
    <section className={styles.landing} aria-labelledby={headingId}>
      <div className={styles.intro}>
        <h2 id={headingId} className={styles.lede}>
          Behind Santa's workshop is a corner nobody visits: the Department of Unclaimed Goods.
        </h2>
        <p className={styles.sublede}>
          Every package here was wrapped with care, labelled with a rhyme, and wanted by no one. Your job is to inspect them.
        </p>
      </div>

      <ol className={styles.steps}>
        <li className={styles.step}>
          <div className={styles.illustration}>
            <div className={styles.tagWrap}>
              <RhymeTag rhyme={SAMPLE_RHYME} compact />
            </div>
          </div>
          <p className={styles.stepNumber}>Step 1</p>
          <h3 className={styles.stepTitle}>Read the rhyme</h3>
          <p className={styles.stepText}>Every package comes with a rhyme. It hints. It does not help.</p>
        </li>

        <li className={styles.step}>
          <div className={styles.illustration} aria-hidden="true">
            <div className={styles.form}>
              <p className={styles.formTitle}>Inspection form 27-B</p>
              <p className={styles.formField}>
                Your guess: <span className={styles.formBlank} />
              </p>
              <p className={styles.formField}>
                Signature: <span className={styles.formBlank} />
              </p>
              <Stamp className={styles.formStamp}>Not required</Stamp>
            </div>
          </div>
          <p className={styles.stepNumber}>Step 2</p>
          <h3 className={styles.stepTitle}>Guess what's inside</h3>
          <p className={styles.stepText}>In your head. There is no form for this. We checked.</p>
        </li>

        <li className={styles.step}>
          <div className={styles.illustration}>
            <div className={styles.artWrap}>
              <ScanTeaser />
            </div>
          </div>
          <p className={styles.stepNumber}>Step 3</p>
          <h3 className={styles.stepTitle}>X-ray the package</h3>
          <p className={styles.stepText}>See what's really inside, and why it is completely useless. It always is.</p>
        </li>
      </ol>

      <div className={styles.cta}>
        <Button onClick={onBack}>Back to the Desk</Button>
        <p className={styles.ctaMeta}>
          Packages awaiting inspection: {packageCount} · Sound: optional
        </p>
      </div>
    </section>
  );
}
