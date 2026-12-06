import React, {useState} from 'react';
import styles from './styles.module.css';

export default function LessonNotes({lesson, hasDraft, visual, begin}) {
  const [choice, setChoice] = useState(null);
  const prediction = lesson.prediction;
  const selected = choice === null ? null : prediction.choices[choice];

  return <section className={styles.lessonNotes} aria-label="Level lesson">
    <div className={styles.noteHeading}><span className={styles.eyebrow}>{lesson.mode}</span>
      <h3>{lesson.title}</h3></div>
    {lesson.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    <section className={styles.reading} aria-label={visual ? 'Reading the picture' : 'Reading the Lean'}>
      <h4>{visual ? 'Read the picture, one piece at a time' : 'Read the Lean, one piece at a time'}</h4>
      <dl>{lesson.reading.map(([code, explanation]) => <div key={code}>
        <dt><code>{code}</code></dt><dd>{explanation}</dd>
      </div>)}</dl>
    </section>
    {lesson.example && <section className={styles.workedExample} aria-label="Worked example">
      <h4>{lesson.example.title}</h4>
      <pre>{lesson.example.code}</pre><p>{lesson.example.explanation}</p>
    </section>}
    <fieldset className={styles.prediction}>
      <legend>Pause &amp; predict</legend>
      <p>{prediction.question}</p>
      <div>{prediction.choices.map((item, index) => <button type="button" key={item.text}
        aria-pressed={choice === index} data-prediction-choice={index} onClick={() => setChoice(index)}>
        <span aria-hidden="true">{String.fromCharCode(65 + index)}</span>{item.text}
      </button>)}</div>
      <p className={styles.predictionFeedback} role="status" data-correct={selected?.correct === true}>
        {selected ? selected.feedback : 'Think it through, or try a choice. This is a conversation, not a scored quiz.'}
      </p>
    </fieldset>
    <div className={styles.lessonTakeaway}><span className={styles.eyebrow}>TAKE THIS WITH YOU</span><p>{lesson.takeaway}</p></div>
    <div className={styles.lessonContinue}>
      <span>{visual ? 'Build, inspect, and rewire. The rules stay in your toolkit.' : 'The facts and tactic guide stay available while you work.'}</span>
      <button type="button" className={styles.primary} onClick={begin} data-begin-challenge="true">
        {hasDraft ? visual ? 'Return to your construction' : 'Return to your proof' : 'Try the challenge'} <span aria-hidden="true">&rarr;</span>
      </button>
    </div>
  </section>;
}
