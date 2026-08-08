import { useMemo, useState } from 'react'
import './App.css'

type Player = {
  id: string
  name: string
}

function App() {
  const [stage, setStage] = useState<'create' | 'round' | 'summary'>('create')
  const [playerCount, setPlayerCount] = useState('3')
  const [numRounds, setNumRounds] = useState('5')
  const [playerNames, setPlayerNames] = useState<string[]>(['', '', ''])
  const [players, setPlayers] = useState<Player[]>([])
  const [currentRound, setCurrentRound] = useState(1)
  const [roundValues, setRoundValues] = useState<Record<string, string>>({})
  const [roundHistory, setRoundHistory] = useState<Record<number, Record<string, string>>>({})
  const [editingRound, setEditingRound] = useState<number | null>(null)
  const [draftRoundValues, setDraftRoundValues] = useState<Record<string, string>>({})
  const [originalRoundValues, setOriginalRoundValues] = useState<Record<string, string>>({})
  const [showRunningTotals, setShowRunningTotals] = useState(false)

  const isCreateValid = useMemo(
    () => playerNames.every((name) => name.trim().length > 0),
    [playerNames],
  )

  const parsedPlayerCount = Math.max(2, Math.min(30, Number(playerCount) || 3))
  const parsedNumRounds = Math.max(1, Math.min(30, Number(numRounds) || 5))

  const roundTotal = useMemo(
    () => Object.values(roundValues).reduce((sum, value) => sum + Number(value || 0), 0),
    [roundValues],
  )

  const isRoundBalanced = roundTotal === 0

  const runningTotals = useMemo(() => {
    const totals = players.reduce<Record<string, number>>((acc, player) => {
      acc[player.id] = Object.values(roundHistory).reduce(
        (sum, values) => sum + Number(values[player.id] || 0),
        0,
      )
      return acc
    }, {})

    return players.reduce<Record<string, number>>((acc, player) => {
      acc[player.id] = totals[player.id] + Number(roundValues[player.id] || 0)
      return acc
    }, {})
  }, [players, roundHistory, roundValues])

  const handlePlayerCountChange = (value: string) => {
    if (!/^\d*$/.test(value)) return
    setPlayerCount(value)
    const nextCount = Math.max(2, Math.min(30, Number(value) || 2))
    setPlayerNames((prev) => {
      const next = [...prev]
      while (next.length < nextCount) next.push('')
      return next.slice(0, nextCount)
    })
  }

  const buildEmptyRoundValues = () => {
    return players.reduce<Record<string, string>>((acc, player) => {
      acc[player.id] = '0'
      return acc
    }, {})
  }

  const handleStartGame = () => {
    if (!isCreateValid) return

    const nextPlayers = playerNames.slice(0, parsedPlayerCount).map((name, index) => ({
      id: `player-${index + 1}`,
      name: name.trim(),
    }))

    setPlayers(nextPlayers)
    const initialValues = nextPlayers.reduce<Record<string, string>>((acc, player) => {
      acc[player.id] = '0'
      return acc
    }, {})
    setRoundValues(initialValues)
    setRoundHistory({})
    setCurrentRound(1)
    setStage('round')
  }

  const sanitizeSignedValue = (value: string) => {
    const cleaned = value.replace(/[^0-9-]/g, '')
    const hasNegativeSign = cleaned.startsWith('-')
    const digits = cleaned.replace(/-/g, '')
    return hasNegativeSign ? `-${digits}` : digits
  }

  const handleRoundValueChange = (playerId: string, value: string) => {
    setRoundValues((prev) => ({
      ...prev,
      [playerId]: sanitizeSignedValue(value),
    }))
  }

  const handleEditRoundValueChange = (playerId: string, value: string) => {
    setDraftRoundValues((prev) => ({
      ...prev,
      [playerId]: sanitizeSignedValue(value),
    }))
  }

  const handleToggleRoundSign = (playerId: string) => {
    setRoundValues((prev) => {
      const currentValue = prev[playerId] ?? '0'
      const nextValue = currentValue.startsWith('-') ? currentValue.slice(1) : `-${currentValue}`
      return {
        ...prev,
        [playerId]: nextValue,
      }
    })
  }

  const handleToggleEditRoundSign = (playerId: string) => {
    setDraftRoundValues((prev) => {
      const currentValue = prev[playerId] ?? '0'
      const nextValue = currentValue.startsWith('-') ? currentValue.slice(1) : `-${currentValue}`
      return {
        ...prev,
        [playerId]: nextValue,
      }
    })
  }

  const handleNextRound = () => {
    if (!isRoundBalanced) return
    setRoundHistory((prev) => ({
      ...prev,
      [currentRound]: roundValues,
    }))

    if (currentRound >= parsedNumRounds) {
      setEditingRound(null)
      setDraftRoundValues({})
      setOriginalRoundValues({})
      setStage('summary')
      return
    }

    setEditingRound(null)
    setDraftRoundValues({})
    setOriginalRoundValues({})
    setCurrentRound((round) => round + 1)
    setRoundValues(() => buildEmptyRoundValues())
  }

  const handleOpenRoundEditor = (roundNumber: number) => {
    const savedValues = { ...(roundHistory[roundNumber] ?? buildEmptyRoundValues()) }
    setEditingRound(roundNumber)
    setDraftRoundValues(savedValues)
    setOriginalRoundValues(savedValues)
  }

  const handleSaveEditedRound = () => {
    if (editingRound === null || !isDraftBalanced) return

    setRoundHistory((prev) => ({
      ...prev,
      [editingRound]: draftRoundValues,
    }))

    setEditingRound(null)
    setDraftRoundValues({})
    setOriginalRoundValues({})
  }

  const handleCancelEditedRound = () => {
    setDraftRoundValues(originalRoundValues)
    setEditingRound(null)
    setDraftRoundValues({})
    setOriginalRoundValues({})
  }

  const handleRestart = () => {
    setStage('create')
    setPlayerNames(['', '', ''])
    setPlayerCount('3')
    setNumRounds('5')
    setPlayers([])
    setRoundValues({})
    setRoundHistory({})
    setEditingRound(null)
    setDraftRoundValues({})
    setOriginalRoundValues({})
    setCurrentRound(1)
  }

  const finalTotals = useMemo(() => {
    return players.reduce<Record<string, number>>((totals, player) => {
      totals[player.id] = Object.values(roundHistory).reduce(
        (sum, values) => sum + Number(values[player.id] || 0),
        0,
      )
      return totals
    }, {})
  }, [players, roundHistory])

  const editableRoundNumbers = useMemo(() => {
    const roundNumbers = Object.keys(roundHistory)
      .map((value) => Number(value))
      .filter((value) => !Number.isNaN(value))
      .sort((left, right) => left - right)

    if (stage === 'round') {
      return roundNumbers.filter((roundNumber) => roundNumber < currentRound)
    }

    return roundNumbers
  }, [currentRound, roundHistory, stage])

  const draftRoundTotal = useMemo(
    () => Object.values(draftRoundValues).reduce((sum, value) => sum + Number(value || 0), 0),
    [draftRoundValues],
  )

  const isDraftBalanced = draftRoundTotal === 0

  const renderEditRoundPanel = () => (
    <div className="edit-round-panel">
      <h2>{`Editing round ${editingRound}`}</h2>

      <div className="status-bar">
        <div className="status-pill">Draft total: {draftRoundTotal}</div>
        <div className={isDraftBalanced ? 'status-pill balanced' : 'status-pill unbalanced'}>
          {isDraftBalanced ? 'Balanced' : 'Not balanced'}
        </div>
      </div>

      <div className="player-fields">
        {players.map((player) => (
          <div className="field-group" key={player.id}>
            <label htmlFor={`edit-${player.id}`}>{player.name}</label>
            <div className="score-input-row">
              <input
                id={`edit-${player.id}`}
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                pattern="^-?\d*$"
                value={draftRoundValues[player.id] ?? '0'}
                onChange={(event) => handleEditRoundValueChange(player.id, event.target.value)}
              />
              <button
                type="button"
                className="sign-toggle-button"
                onClick={() => handleToggleEditRoundSign(player.id)}
                aria-label={`Toggle sign for ${player.name}`}
              >
                {draftRoundValues[player.id]?.startsWith('-') ? 'Make positive' : 'Make negative'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="action-row">
        <button
          type="button"
          className="primary-button"
          onClick={handleSaveEditedRound}
          disabled={!isDraftBalanced}
        >
          Save changes
        </button>
        <button type="button" className="secondary-button" onClick={handleCancelEditedRound}>
          Cancel
        </button>
        {!isDraftBalanced && <div className="hint error">Round total must equal 0 to continue.</div>}
      </div>
    </div>
  )

  if (stage === 'create') {
    return (
      <main className="app-container">
        <section className="page-card">
          <h1>Poker Balance Tracker</h1>
          <p className="subtitle">Create a new game and enter player names.</p>

          <div className="field-group">
            <label htmlFor="player-count">Players</label>
            <input
              id="player-count"
              type="text"
              inputMode="numeric"
              pattern="\d*"
              value={playerCount}
              onChange={(event) => handlePlayerCountChange(event.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="round-count">Rounds</label>
            <input
              id="round-count"
              type="text"
              inputMode="numeric"
              pattern="\d*"
              value={numRounds}
              onChange={(event) => {
                const nextValue = event.target.value
                if (/^\d*$/.test(nextValue)) {
                  setNumRounds(nextValue)
                }
              }}
            />
          </div>

          <div className="player-fields">
            <h2>Player names</h2>
            {playerNames.slice(0, parsedPlayerCount).map((name, index) => (
              <div className="field-group" key={`player-${index}`}>
                <label htmlFor={`player-name-${index}`}>{`Player ${index + 1}`}</label>
                <input
                  id={`player-name-${index}`}
                  type="text"
                  value={name}
                  placeholder={`Name ${index + 1}`}
                  onChange={(event) => {
                    const nextNames = [...playerNames]
                    nextNames[index] = event.target.value
                    setPlayerNames(nextNames)
                  }}
                />
              </div>
            ))}
          </div>

          <div className="action-row">
            <button
              type="button"
              className="primary-button"
              onClick={handleStartGame}
              disabled={!isCreateValid}
            >
              Start game
            </button>
            <div className="hint">Next: enter values for round 1.</div>
          </div>
        </section>
      </main>
    )
  }

  if (stage === 'round') {
    return (
      <main className="app-container">
        <section className="page-card">
          <div className="round-header">
            <div>
              <h1>{`Round ${currentRound} / ${parsedNumRounds}`}</h1>
              <p className="subtitle">Enter each player's balance for this round.</p>
            </div>
            <button type="button" className="secondary-button" onClick={handleRestart}>
              Start over
            </button>
          </div>

          <div className="status-bar">
            <div className="status-pill">Round total: {roundTotal}</div>
            <div className={isRoundBalanced ? 'status-pill balanced' : 'status-pill unbalanced'}>
              {isRoundBalanced ? 'Balanced' : 'Not balanced'}
            </div>
          </div>

          <div className="running-totals-toggle">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setShowRunningTotals((value) => !value)}
            >
              {showRunningTotals ? 'Hide running totals' : 'View running totals'}
            </button>
          </div>

          {showRunningTotals && (
            <div className="running-totals-panel">
              <h2>Running Totals</h2>
              <div className="running-totals-grid">
                {players.map((player) => (
                  <div className="running-totals-row" key={player.id}>
                    <span>{player.name}</span>
                    <strong>{runningTotals[player.id]}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {editingRound !== null ? (
            renderEditRoundPanel()
          ) : (
            <>
              {editableRoundNumbers.length > 0 && (
                <div className="field-group">
                  <label htmlFor="previous-round-edit-select">Edit previous round</label>
                  <select
                    id="previous-round-edit-select"
                    className="edit-round-select"
                    value=""
                    onChange={(event) => {
                      const roundNumber = Number(event.target.value)
                      if (!Number.isNaN(roundNumber)) {
                        handleOpenRoundEditor(roundNumber)
                      }
                    }}
                  >
                    <option value="">Select a previous round</option>
                    {editableRoundNumbers.map((roundNumber) => (
                      <option key={roundNumber} value={roundNumber}>
                        {`Round ${roundNumber}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="player-fields">
                {players.map((player) => (
                  <div className="field-group" key={player.id}>
                    <label htmlFor={player.id}>{player.name}</label>
                    <div className="score-input-row">
                      <input
                        id={player.id}
                        type="text"
                        inputMode="text"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        pattern="^-?\d*$"
                        value={roundValues[player.id] ?? '0'}
                        onChange={(event) => handleRoundValueChange(player.id, event.target.value)}
                      />
                      <button
                        type="button"
                        className="sign-toggle-button"
                        onClick={() => handleToggleRoundSign(player.id)}
                        aria-label={`Toggle sign for ${player.name}`}
                      >
                        {roundValues[player.id]?.startsWith('-') ? 'Make positive' : 'Make negative'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {editingRound === null && (
            <div className="action-row">
              <button
                type="button"
                className="primary-button"
                onClick={handleNextRound}
                disabled={!isRoundBalanced}
              >
                {currentRound >= parsedNumRounds ? 'Finish game' : 'Next round'}
              </button>
              {!isRoundBalanced && <div className="hint error">Round total must equal 0 to continue.</div>}
            </div>
          )}
        </section>
      </main>
    )
  }

  return (
    <main className="app-container">
      <section className="page-card">
        <h1>Game complete</h1>
        <p className="subtitle">Final totals for each player.</p>

        <div className="player-fields">
          {players.map((player) => (
            <div className="summary-row" key={player.id}>
              <span>{player.name}</span>
              <span>{finalTotals[player.id]}</span>
            </div>
          ))}
        </div>

        {editingRound !== null ? (
          renderEditRoundPanel()
        ) : (
          editableRoundNumbers.length > 0 && (
            <div className="field-group">
              <label htmlFor="summary-round-edit-select">Edit previous round</label>
              <select
                id="summary-round-edit-select"
                className="edit-round-select"
                value=""
                onChange={(event) => {
                  const roundNumber = Number(event.target.value)
                  if (!Number.isNaN(roundNumber)) {
                    handleOpenRoundEditor(roundNumber)
                  }
                }}
              >
                <option value="">Select a previous round</option>
                {editableRoundNumbers.map((roundNumber) => (
                  <option key={roundNumber} value={roundNumber}>
                    {`Round ${roundNumber}`}
                  </option>
                ))}
              </select>
            </div>
          )
        )}

        {editingRound === null && (
          <div className="action-row">
            <button type="button" className="primary-button" onClick={handleRestart}>
              New game
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

export default App
