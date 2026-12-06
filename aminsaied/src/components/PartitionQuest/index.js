import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {
  chainChoices, chooseCheckpoint, enterLevel, FINISH, getPartition, hintFor,
  initialGame, isSolved, keyOf, labelOf, levelUnlocked, missionFeedback, move, partitions, playChallenge,
  restoreGame, SAVE_KEY, spokenLabel, TARGET, undo,
} from './model.mjs';
import {advancedLevels} from './chapter.mjs';
import {ChallengeBoard, ChallengeMap} from './ChapterTwo';
import PartitionDiagram from './PartitionDiagram';
import styles from './styles.module.css';

const levels = [
  {
    name: 'Make a match',
    title: 'Two pairs. One grouping.',
    mission: 'Put 1 with 3, and 2 with 4. Start with four separate groups and merge your way to the target.',
    word: 'Set partition',
  },
  {
    name: 'Find another way',
    title: 'Same destination. New route.',
    mission: 'Make the same two pairs, but take a different route from your first one. Which pair could you join first this time?',
    word: 'Partition lattice',
  },
  {
    name: 'Collect a chain',
    title: 'Which checkpoints fit together?',
    mission: 'Collect a complete route from four separate groups to one group. Choose each next checkpoint from the cards: exactly one merge per step.',
    word: 'Chain',
  },
  ...advancedLevels,
];

function Grouping({grouping, small = false}) {
  return (
    <span className={`${styles.grouping} ${small ? styles.smallGrouping : ''}`}
      role="img" aria-label={spokenLabel(grouping)}>
      {getPartition(grouping).map((block) => (
        <span className={styles.miniGroup} key={block.join('')}>
          {block.map((point) => <span key={point}>{point}</span>)}
        </span>
      ))}
    </span>
  );
}

function Route({path, slots = path.length, label}) {
  return (
    <ol className={styles.route} aria-label={label}>
      {Array.from({length: slots}, (_, index) => (
        <li key={index} data-empty={!path[index]}>
          <span className={styles.checkpointLabel}>
            {index === 0 ? 'Start' : path[index] === FINISH ? 'All together' : `Checkpoint ${index}`}
          </span>
          {path[index]
            ? <Grouping grouping={path[index]} small />
            : <span className={styles.emptySlot}>{index === path.length ? 'Choose the next card' : 'Then keep going'}</span>}
          {index < slots - 1 && <span className={styles.routeArrow} aria-hidden="true">&rarr;</span>}
        </li>
      ))}
    </ol>
  );
}

function LatticeMap({game, onReveal}) {
  const path = game.level === 3 ? game.chain : game.path;
  const current = path.at(-1);
  const goal = game.level === 3 ? FINISH : TARGET;
  const known = (key) => game.revealMap || game.discovered.includes(key) || key === goal;
  return (
    <section className={styles.mapSection} aria-labelledby="quest-map-heading">
      <div className={styles.mapHeading}>
        <div>
          <p className={styles.eyebrow}>Your discoveries become a map</p>
          <h2 id="quest-map-heading">Every grouping is a room.</h2>
        </div>
        <div className={styles.mapTools}>
          <span>{game.discovered.length} of 15 groupings visited</span>
          <button type="button" className={styles.quietButton} aria-pressed={game.revealMap} onClick={onReveal}>
            {game.revealMap ? 'Show only my discoveries' : 'Reveal the whole map'}
          </button>
        </div>
      </div>
      <p className={styles.mapIntro}>Merging moves upward. Each line joins two groupings that differ by one whole-group merge.
        Different routes can meet in the same room.</p>
      <PartitionDiagram visible={partitions.map(keyOf).filter(known)}
        route={path} reference={game.level > 1 ? game.firstRoute : []}
        current={current} goal={goal}
        description={`Four-point partition lattice. ${game.discovered.length} of 15 groupings visited. Current grouping: ${labelOf(current)}.`} />
      <div className={styles.mapLegend} id="quest-map-caption">
        <span><i className={styles.currentLine} aria-hidden="true" />Your current route</span>
        {game.level > 1 && <span><i className={styles.originalLine} aria-hidden="true" />Your original route</span>}
        <span>Line crossings are not extra rooms. Bars separate groups: 13 | 24 means 1 with 3, and 2 with 4.</span>
      </div>
      <details className={styles.mapDetails}>
        <summary>Read the map without the drawing</summary>
        {[4, 3, 2, 1].map((groups) => (
          <p key={groups}><strong>{groups} {groups === 1 ? 'group' : 'groups'}: </strong>
            {partitions.filter((partition) => partition.length === groups && known(keyOf(partition)))
              .map((partition) => labelOf(keyOf(partition))).join('; ') || 'Not discovered yet.'}</p>
        ))}
        <p>A grouping is below another when you can reach the latter by merging whole groups.
          This is the refinement order. The drawing shows only single-merge steps.</p>
      </details>
    </section>
  );
}

export default function PartitionQuest() {
  const [game, setGame] = useState(initialGame);
  const [ready, setReady] = useState(false);
  const [saveBlocked, setSaveBlocked] = useState(false);
  const [storageNotice, setStorageNotice] = useState('');
  const [selected, setSelected] = useState(null);
  const [dragged, setDragged] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [hint, setHint] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const board = useRef(null);
  const heading = useRef(null);
  const focusBoard = useRef(false);
  const focusHeading = useRef(false);
  const restartDetails = useRef(null);
  const level = levels[game.level - 1];
  const solved = isSolved(game);
  const path = game.level === 3 ? game.chain : game.path;
  const current = path.at(-1);
  const groups = getPartition(current);
  const atTarget = game.level !== 3 && current === TARGET;
  const explanation = feedback ?? missionFeedback(game);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SAVE_KEY);
      if (saved !== null) setGame(restoreGame(saved));
    } catch (error) {
      setSaveBlocked(true);
      setStorageNotice(`Saved progress could not be loaded: ${error.message} You can play, but it will not be overwritten. Use "Start a new game" to replace it.`);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || saveBlocked) return;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(game));
    } catch (error) {
      setSaveBlocked(true);
      setStorageNotice(`Progress could not be saved: ${error.message} This game still works, but refreshing may lose your new moves.`);
    }
  }, [game, ready, saveBlocked]);

  useEffect(() => {
    if (focusHeading.current) {
      heading.current?.focus({preventScroll: true});
      heading.current?.scrollIntoView({block: 'start'});
      focusHeading.current = false;
      focusBoard.current = false;
    } else if (focusBoard.current) {
      board.current?.focus({preventScroll: true});
      focusBoard.current = false;
    }
  }, [game]);

  function update(next, message = null) {
    setGame(next);
    setFeedback(message);
    setSelected(null);
    setDragged(null);
    setDropTarget(null);
    setHint(false);
  }

  function joinGroups(firstKey, secondKey) {
    const first = groups.findIndex((block) => block.join('') === firstKey);
    const second = groups.findIndex((block) => block.join('') === secondKey);
    if (first < 0 || second < 0 || first === second) {
      setFeedback({kind: 'notice', title: 'Choose two different groups on this board.',
        text: 'Only whole groups from the current grouping can be joined. Click or tap one, then another.'});
      return;
    }
    focusBoard.current = true;
    update(move(game, first, second));
  }

  function chooseGroup(key) {
    if (selected === null) {
      setSelected(key);
    } else if (selected === key) {
      setSelected(null);
    } else {
      joinGroups(selected, key);
    }
  }

  function goToLevel(number) {
    focusHeading.current = true;
    setAttempt((value) => value + 1);
    update(enterLevel(game, number));
  }

  function resetAll() {
    focusHeading.current = true;
    setAttempt((value) => value + 1);
    update(initialGame());
    setSaveBlocked(false);
    setStorageNotice('');
    restartDetails.current.open = false;
  }

  function pickCheckpoint(key) {
    const result = chooseCheckpoint(game, key);
    focusBoard.current = result.game !== game;
    update(result.game, result.feedback);
  }

  function sendChallenge(action) {
    const result = playChallenge(game, action);
    update(result.game, result.feedback);
  }

  const completedLevel = (number) => number <= 3 ? number <= game.completed : game.advancedDone.includes(number);
  const advancedUndo = game.challenge.history?.length > 1 || (game.level === 7 && game.challenge.step > 0);

  return (
    <main className={styles.quest} data-partition-quest="true">
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>From merging groups to moving symmetries</p>
          <h1>Partition Quest<span aria-hidden="true">.</span></h1>
          <p>Merge groups. Discover paths. Build the mathematics by playing.</p>
        </div>
        <div className={styles.chapterBadge}>
          <span className={styles.badgeDots} aria-hidden="true">{[1, 2, 3, 4].map((n) => <i key={n}>{n}</i>)}</span>
          <span>8 playable levels</span>
          <small>No timer. No lives. Room to explore.</small>
        </div>
      </header>

      {game.level <= 3 && <div className={styles.chapterInvitation}>
        <div><strong>Ready for a harder puzzle?</strong><span>Five new levels: intervals, letter actions, ordered blocks, and hidden signs.</span></div>
        <button type="button" className={styles.primaryButton} disabled={!ready}
          onClick={() => goToLevel(4)}>Start chapter two &rarr;</button>
      </div>}
      <nav className={styles.chapterNav} aria-label="Game levels">
        {[0, 1].map((chapter) => <div key={chapter}>
          <p className={styles.eyebrow}>{chapter === 0 ? 'Chapter one / learn the objects' : 'Chapter two / uncover the symmetries'}</p>
          <div className={`${styles.levelNav} ${chapter === 1 ? styles.advancedNav : ''}`}>
        {levels.map((item, index) => (chapter === 0 ? index < 3 : index >= 3) && (
          <button type="button" key={item.name} disabled={!ready || !levelUnlocked(game, index + 1)}
            aria-current={game.level === index + 1 ? 'step' : undefined}
            onClick={() => goToLevel(index + 1)}>
            <span className={styles.levelNumber}>{index + 1}</span>
            <span><strong>{item.name}</strong><small>{completedLevel(index + 1) ? 'Completed / replay' : !levelUnlocked(game, index + 1) ? `After level ${index}` : 'Ready to play'}</small></span>
            {completedLevel(index + 1) && <span className={styles.completedMark} aria-label="Completed">&#10003;</span>}
          </button>
        ))}
          </div>
        </div>)}
      </nav>

      {storageNotice && <p className={styles.storageNotice} role="alert">{storageNotice}</p>}

      <section aria-labelledby="quest-mission-heading">
        <div className={styles.missionHeading} ref={heading} tabIndex={-1}>
          <p className={styles.eyebrow}>Level {game.level} / your mission</p>
          <h2 id="quest-mission-heading">{level.title}</h2>
          <p>{game.level === 5 && game.challenge.stage > 0
            ? 'Find a relabeling that keeps ac | bd fixed but changes the intermediate checkpoint ac | b | d. The same room can hide different routes.'
            : level.mission}</p>
        </div>
        <div className={styles.playLayout}>
          <div className={styles.playPanel}>
            {game.level >= 4 ? (
              <ChallengeBoard key={`${game.level}-${attempt}`} level={game.level} state={game.challenge} send={sendChallenge} ready={ready} />
            ) : game.level < 3 ? (
              <>
                <div className={styles.targetRow}>
                  <div><span className={styles.smallLabel}>Your target</span><Grouping grouping={TARGET} /></div>
                  <p>Same bubble = same group.<br />Bubble order does not matter.</p>
                </div>
                {game.level === 2 && (
                  <div className={styles.originalRoute}>
                    <span className={styles.smallLabel}>Your original route / find the other branch</span>
                    <Route path={game.firstRoute} label="Your original route to the target" />
                  </div>
                )}
                <div className={styles.boardHeading}>
                  <span>{groups.length} {groups.length === 1 ? 'group' : 'groups'} on your board</span>
                  <span>{game.path.length - 1} {game.path.length === 2 ? 'merge' : 'merges'} made</span>
                </div>
                <div className={styles.mergeBoard} ref={board} tabIndex={-1} role="group"
                  aria-label="Current grouping. Select two groups to merge."
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      setSelected(null);
                      setDragged(null);
                      setDropTarget(null);
                    }
                  }}>
                  {groups.map((block) => {
                    const key = block.join('');
                    return (
                      <button type="button" key={key} className={styles.bubble}
                        data-block={key} data-drop-target={dropTarget === key}
                        aria-pressed={selected === key}
                        aria-label={`Group ${block.join(', ')}${selected === key ? ', selected; choose another group to merge' : ''}`}
                        disabled={!ready || atTarget || groups.length < 2}
                        draggable={ready && !atTarget && groups.length > 1}
                        onClick={() => chooseGroup(key)}
                        onDragStart={(event) => {
                          event.dataTransfer.setData('application/x-partition-quest-block', key);
                          event.dataTransfer.effectAllowed = 'move';
                          setDragged(key);
                          setSelected(key);
                        }}
                        onDragOver={(event) => {
                          if (dragged && dragged !== key) {
                            event.preventDefault();
                            event.dataTransfer.dropEffect = 'move';
                            setDropTarget(key);
                          }
                        }}
                        onDragLeave={() => setDropTarget(null)}
                        onDrop={(event) => {
                          event.preventDefault();
                          const source = event.dataTransfer.getData('application/x-partition-quest-block');
                          joinGroups(source, key);
                        }}
                        onDragEnd={() => {
                          setDragged(null);
                          setDropTarget(null);
                          setSelected(null);
                        }}>
                        {block.map((point) => <span className={styles.token} key={point}>{point}</span>)}
                      </button>
                    );
                  })}
                </div>
                <p className={styles.boardInstruction} aria-live="polite">
                  {atTarget ? 'Target reached. See what your route tells you.'
                    : groups.length === 1 ? 'All four are together. Undo a move to make two separate pairs.'
                      : selected ? `Group ${selected.split('').join(', ')} selected. Now choose a different group.`
                        : 'Click or tap one group, then another to merge them. You can also drag one onto another.'}
                </p>
                <div className={styles.currentRoute}>
                  <span className={styles.smallLabel}>Your route this time</span>
                  <Route path={game.path} label="Your current merge route" />
                </div>
              </>
            ) : (
              <>
                <div className={styles.chainHeader}>
                  <span className={styles.smallLabel}>Your collected route</span>
                  <span>{game.chain.length} of 4 checkpoints</span>
                </div>
                <Route path={game.chain} slots={4} label="Your chain with four checkpoint slots" />
                <div className={styles.cardShelf} ref={board} tabIndex={-1} role="group" aria-label="Choose the next checkpoint">
                  {chainChoices(game).map((key) => {
                    const collected = game.chain.includes(key);
                    return (
                      <button type="button" key={key} data-checkpoint={key}
                        disabled={!ready || collected || solved} onClick={() => pickCheckpoint(key)}
                        className={styles.checkpointCard}>
                        <span className={styles.smallLabel}>{collected ? 'Collected' : `${getPartition(key).length} groups`}</span>
                        <Grouping grouping={key} small />
                        <span>{labelOf(key)}</span>
                      </button>
                    );
                  })}
                </div>
                <p className={styles.boardInstruction}>Choose a card that can follow your last checkpoint.
                  Keep every group you have already made; join two whole groups to take one step.</p>
              </>
            )}
            <div className={styles.boardControls}>
              {game.level !== 4 && <button type="button" className={styles.secondaryButton}
                disabled={!ready || (game.level >= 4 ? !advancedUndo || solved : path.length === 1)}
                onClick={() => {
                  focusBoard.current = true;
                  update(undo(game));
                }}>&larr; Undo</button>}
              <button type="button" className={styles.quietButton} disabled={!ready}
                onClick={() => goToLevel(game.level)}>Try again</button>
              <button type="button" className={styles.quietButton} disabled={!ready}
                aria-expanded={hint} aria-controls="quest-hint" onClick={() => setHint(!hint)}>
                {hint ? 'Hide hint' : 'A small hint'}
              </button>
            </div>
            {hint && <p id="quest-hint" className={styles.hint}>{hintFor(game)}</p>}
          </div>

          <aside className={styles.feedbackColumn}>
            <div className={styles.feedback} data-kind={explanation.kind} role="status" aria-atomic="true">
              <p className={styles.eyebrow}>{solved ? 'Discovery unlocked' : explanation.kind === 'notice' ? 'Try a different move' : 'How this works'}</p>
              <h3>{explanation.title}</h3>
              <p>{explanation.text}</p>
            </div>
            {solved && (
              <div className={styles.reward}>
                <span className={styles.smallLabel}>A name for what you discovered</span>
                <strong>{level.word}</strong>
                {game.level < levels.length && <button type="button" className={styles.primaryButton}
                  onClick={() => goToLevel(game.level + 1)}>Play level {game.level + 1} &rarr;</button>}
              </div>
            )}
            {game.level <= 3 ? <div className={styles.readingKey}>
              <span className={styles.smallLabel}>Read the board</span>
              <p><strong>A number</strong> is a point.</p>
              <p><strong>A bubble</strong> is a group of points.</p>
              <p><strong>A grouping</strong> includes every point, exactly once.</p>
              <p><strong>A move</strong> joins two whole groups. It never splits one.</p>
            </div> : <div className={styles.readingKey}>
              <span className={styles.smallLabel}>Keep these distinct</span>
              <p><strong>Merging</strong> changes which points are together.</p>
              <p><strong>Relabeling</strong> permutes the points everywhere.</p>
              <p><strong>Reordering blocks</strong> changes their named positions, not their contents.</p>
              <p>Jumping into chapter two does not mark the tutorial as completed.</p>
            </div>}
            {game.level === 3 && (
              <details className={styles.conceptNote}>
                <summary>Does every chain need every checkpoint?</summary>
                <p>No. Skipping checkpoints can still give a chain, as long as all its groupings are comparable by merging.
                  This mission asks for a full route from start to finish, one merge at a time: a maximal chain.</p>
              </details>
            )}
          </aside>
        </div>
      </section>

      {game.level === 3 && solved && (
        <section className={styles.chapterComplete} aria-labelledby="quest-complete-heading">
          <div>
            <p className={styles.eyebrow}>Chapter one complete</p>
            <h2 id="quest-complete-heading">You built the world behind the symbols.</h2>
            <p>You made groupings, found two routes to the same grouping, and collected a chain.
              Those are the objects the next chapter will use &mdash; before introducing homology.</p>
          </div>
          <div>
            <span className={styles.smallLabel}>Chapter two / five harder levels</span>
            <p>Reconstruct a whole interval. Move the lattice with letter permutations. Give blocks named slots and find a hidden minus sign.</p>
            <button type="button" className={styles.primaryButton} onClick={() => goToLevel(4)}>Start chapter two &rarr;</button>
          </div>
        </section>
      )}

      {game.level === 8 && solved && <section className={styles.chapterComplete} aria-labelledby="quest-complete-heading">
        <div><p className={styles.eyebrow}>Chapter two complete</p>
          <h2 id="quest-complete-heading">One world. Two commuting symmetries.</h2>
          <p>You reconstructed an interval, transported routes, distinguished letters from block positions, and found their action on a homology class.</p></div>
        <div><p>The next question is how these spaces break into irreducible pieces. The advanced lab has the exact decomposition data.</p>
          <Link to="/explorations/whitney-homology" className={styles.sandboxLink}>Open the symmetry lab &rarr;</Link></div>
      </section>}

      {game.level >= 4 ? <ChallengeMap level={game.level} state={game.challenge} send={sendChallenge} />
        : <LatticeMap game={game} onReveal={() => setGame({...game, revealMap: !game.revealMap})} />}

      <footer className={styles.gameFooter}>
        <span>{!ready ? 'Checking saved progress...' : saveBlocked ? 'Progress is not being saved.' : 'Progress stays in this browser. No account needed.'}</span>
        <details ref={restartDetails}>
          <summary>Start a new game</summary>
          <p>This clears your saved routes and level progress in this browser.</p>
          <button type="button" className={styles.secondaryButton} onClick={resetAll}>Start again from level 1</button>
        </details>
      </footer>
      <details className={styles.mathNotes}>
        <summary>For the mathematically curious</summary>
        <p>The map is the Hasse diagram of the set-partition lattice on four elements:
          15 partitions and 31 single-merge edges. The bottom has four singleton blocks; the top has one block.
          Every pair of partitions has a unique finest common coarsening and a unique coarsest common refinement.
          This is what makes the order a lattice.</p>
        <p>A Hasse diagram is not itself the order complex or a picture of homology.
          There is no homology calculation in these first three levels.
          Level four reconstructs a five-point open interval. Levels five through seven introduce commuting actions on ordered partitions.
          Level eight builds reduced zero-cycles for the two-pair intervals and their ordered-block copies over the rational numbers.</p>
      </details>
      <noscript><p className={styles.storageNotice}>This game needs JavaScript to respond to your moves.
        The rule is simple: merge two whole groups, without splitting any. For the target 13 | 24,
        you can join 1 with 3 first or 2 with 4 first. Those two routes reach the same partition through different intermediate partitions.</p></noscript>
    </main>
  );
}
