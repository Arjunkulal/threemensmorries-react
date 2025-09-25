import { useState } from 'react'
import './GameModeSelector.css'

const GameModeSelector = ({ onSelectMode }) => {
  const [hoveredMode, setHoveredMode] = useState(null)
  const [showDifficulty, setShowDifficulty] = useState(false)

  const modes = [
    {
      key: 'friend',
      title: 'Play with Friend',
      subtitle: 'Two players on the same device',
      icon: '👥',
      description: 'Take turns with a friend to see who can get three in a row!'
    },
    {
      key: 'bot',
      title: 'Play vs AI',
      subtitle: 'Challenge the computer',
      icon: '🤖',
      description: 'Test your skills against our smart AI opponent!'
    }
  ]

  const difficulties = [
    {
      key: 'bot-easy',
      title: 'Easy Bot',
      subtitle: 'Good for beginners',
      icon: '🟢',
      description: 'Makes some random moves, easier to beat'
    },
    {
      key: 'bot-hard',
      title: 'Smart Bot',
      subtitle: 'Strategic opponent',
      icon: '🔴', 
      description: 'Plays strategically, blocks your moves and looks for wins'
    }
  ]

  const handleModeSelect = (modeKey) => {
    if (modeKey === 'bot') {
      setShowDifficulty(true)
    } else {
      onSelectMode(modeKey)
    }
  }

  const handleDifficultySelect = (difficulty) => {
    onSelectMode(difficulty)
  }

  if (showDifficulty) {
    return (
      <div className="game-mode-selector">
        <div className="selector-header">
          <h2>Choose AI Difficulty</h2>
          <p>Select the challenge level for your AI opponent</p>
        </div>
        
        <div className="mode-options">
          {difficulties.map((difficulty) => (
            <div
              key={difficulty.key}
              className={`mode-card ${hoveredMode === difficulty.key ? 'hovered' : ''}`}
              onClick={() => handleDifficultySelect(difficulty.key)}
              onMouseEnter={() => setHoveredMode(difficulty.key)}
              onMouseLeave={() => setHoveredMode(null)}
            >
              <div className="mode-icon">
                {difficulty.icon}
              </div>
              <div className="mode-content">
                <h3 className="mode-title">{difficulty.title}</h3>
                <p className="mode-subtitle">{difficulty.subtitle}</p>
                <p className="mode-description">{difficulty.description}</p>
              </div>
              <div className="mode-arrow">
                →
              </div>
            </div>
          ))}
        </div>
        
        <button 
          className="back-button-selector"
          onClick={() => setShowDifficulty(false)}
        >
          ← Back to Game Modes
        </button>
      </div>
    )
  }

  return (
    <div className="game-mode-selector">
      <div className="selector-header">
        <h2>Choose Game Mode</h2>
        <p>Select how you want to play Three Men's Morris</p>
      </div>
      
      <div className="mode-options">
        {modes.map((mode) => (
          <div
            key={mode.key}
            className={`mode-card ${hoveredMode === mode.key ? 'hovered' : ''}`}
            onClick={() => handleModeSelect(mode.key)}
            onMouseEnter={() => setHoveredMode(mode.key)}
            onMouseLeave={() => setHoveredMode(null)}
          >
            <div className="mode-icon">
              {mode.icon}
            </div>
            <div className="mode-content">
              <h3 className="mode-title">{mode.title}</h3>
              <p className="mode-subtitle">{mode.subtitle}</p>
              <p className="mode-description">{mode.description}</p>
            </div>
            <div className="mode-arrow">
              →
            </div>
          </div>
        ))}
      </div>
      
      <div className="game-rules">
        <h3>How to Play</h3>
        <ul>
          <li>Players take turns placing their marks (X or O) on the 3×3 grid</li>
          <li>The first player to get three marks in a row wins</li>
          <li>Rows can be horizontal, vertical, or diagonal</li>
          <li>If all 9 squares are filled without a winner, it's a draw</li>
        </ul>
      </div>
    </div>
  )
}

export default GameModeSelector