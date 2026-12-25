import React, {useId, useRef} from 'react';
import {FigureWidthToggle, useFigureExpansion} from './FigureExpansion';
import FigureIcon from './FigureIcon';
import styles from './styles.module.css';

export {default as ProjectBoardFigure} from './ProjectBoard';
export {default as ProjectMetricsFigure} from './ProjectMetrics';

const blueprintUrl = 'https://aminsaied.github.io/thesis-lean/blueprint/dep_graph_document.html';

export function BlueprintFigure({children}) {
  const id = useId();
  const {figureRef, expanded, toggleExpanded} = useFigureExpansion();

  return (
    <figure ref={figureRef} className={styles.figure} data-thesis-figure="blueprint" data-figure-expanded={expanded}>
      <div className={styles.figureHeader}>
        <p className={styles.eyebrow}>Live dependency graph</p>
        <div className={styles.figureActions}>
          <FigureWidthToggle expanded={expanded} onToggle={toggleExpanded} controls={`${id}-graph`} label="blueprint" diagonal />
          <a className={styles.iconControl} href={blueprintUrl} target="_blank" rel="noopener noreferrer" aria-label="Open full blueprint (opens in a new tab)" title="Open full blueprint">
            <FigureIcon name="external" />
          </a>
        </div>
      </div>
      <iframe
        key={expanded ? 'wide' : 'narrow'}
        id={`${id}-graph`}
        className={styles.blueprint}
        src={blueprintUrl}
        title="Interactive dependency graph for the thesis formalization"
        aria-describedby={`${id}-graph-help`}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <p id={`${id}-graph-help`} className={styles.figureHelp}>
        Expanding or collapsing reloads the graph to fit and resets its pan and zoom.
      </p>
      <figcaption className={styles.caption}>{children}</figcaption>
    </figure>
  );
}

const textbookUrl = 'https://aminsaied.github.io/thesis-lean/Finite-set-categories___-FB-and-FI/Skeletal-finite-sets/';

export function TextbookFigure({children, caption, id: anchorId}) {
  const id = useId();
  const guideRef = useRef(null);
  const {figureRef, expanded, toggleExpanded} = useFigureExpansion();

  return (
    <figure
      ref={figureRef}
      id={anchorId}
      className={styles.figure}
      data-thesis-figure="textbook"
      data-figure-expanded={expanded}
      aria-label="Live Verso textbook"
    >
      <div className={styles.figureHeader}>
        <p className={styles.eyebrow}>Live Verso textbook</p>
        <div className={styles.figureActions}>
          <button
            type="button"
            className={styles.iconControl}
            aria-label="Textbook reading guide"
            title="Textbook reading guide"
            aria-haspopup="dialog"
            aria-controls={`${id}-guide`}
            onClick={() => guideRef.current.showModal()}
          >
            <FigureIcon name="info" />
          </button>
          <FigureWidthToggle expanded={expanded} onToggle={toggleExpanded} controls={`${id}-viewport`} label="reader" diagonal />
          <a className={styles.iconControl} href={textbookUrl} target="_blank" rel="noopener noreferrer" aria-label="Open textbook (opens in a new tab)" title="Open textbook">
            <FigureIcon name="external" />
          </a>
        </div>
      </div>
      <div id={`${id}-viewport`} className={styles.readerViewport}>
        <iframe
          id={`${id}-reader`}
          className={styles.textbook}
          src={textbookUrl}
          title="Live textbook for the thesis formalization"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <figcaption className={styles.caption}>{caption}</figcaption>
      <dialog
        ref={guideRef}
        id={`${id}-guide`}
        className={styles.readingGuide}
        aria-labelledby={`${id}-guide-title`}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
            event.currentTarget.close();
          }
        }}
      >
        <div className={styles.guideHeader}>
          <h2 id={`${id}-guide-title`}>Using the textbook</h2>
          <button
            type="button"
            className={styles.iconControl}
            aria-label="Close reading guide"
            title="Close reading guide"
            autoFocus
            onClick={() => guideRef.current.close()}
          >
            <FigureIcon name="close" />
          </button>
        </div>
        {children}
      </dialog>
      <noscript>The textbook is embedded. JavaScript enables the reading guide, expansion control, and Lean type tooltips; the direct link above remains available.</noscript>
    </figure>
  );
}
