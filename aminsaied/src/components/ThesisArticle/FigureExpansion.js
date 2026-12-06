import React, {useEffect, useRef, useState} from 'react';
import FigureIcon from './FigureIcon';
import styles from './styles.module.css';

export function useFigureExpansion() {
  const figureRef = useRef(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    const figure = figureRef.current;
    const updateWidth = () => {
      const width = document.documentElement.clientWidth;
      const gutter = Math.min(16, width * 0.04);
      const expandedWidth = Math.min(1600, width - 2 * gutter);
      // Account for the article column's offset beside its table of contents.
      const columnLeft = figure.getBoundingClientRect().left - parseFloat(getComputedStyle(figure).marginLeft);
      figure.style.setProperty('--figure-expanded-width', `${expandedWidth}px`);
      figure.style.setProperty('--figure-expanded-offset', `${(width - expandedWidth) / 2 - columnLeft}px`);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(figure.parentElement);
    observer.observe(document.documentElement);
    window.addEventListener('resize', updateWidth);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateWidth);
      figure.style.removeProperty('--figure-expanded-width');
      figure.style.removeProperty('--figure-expanded-offset');
    };
  }, [expanded]);

  return {figureRef, expanded, toggleExpanded: () => setExpanded((current) => !current)};
}

export function FigureWidthToggle({expanded, onToggle, controls, label, diagonal = false}) {
  const action = `${expanded ? 'Collapse' : 'Expand'} ${label}`;
  const icon = `${expanded ? 'collapse' : 'expand'}${diagonal ? '-diagonal' : ''}`;
  return (
    <button
      type="button"
      className={styles.iconControl}
      aria-label={action}
      title={action}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onToggle}
    >
      <FigureIcon name={icon} />
    </button>
  );
}
