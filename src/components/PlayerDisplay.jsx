import './PlayerDisplay.css'

const PlayerDisplay = ({ currentPlayer, gameStatus, winner, gameMode, gamePhase, piecesPlaced }) => {
  const getStatusMessage = () => {
    if (gameStatus === 'won') {
      if (gameMode && gameMode.startsWith('bot')) {
        return winner === 'X' ? 'You Win! 🎉' : 'AI Wins! 🤖'
      }
      return `Player ${winner} Wins! 🎉`
    }
    
    if (gameStatus === 'draw') {
      return "It's a Draw! 🤝"
    }
    
    if (gamePhase === 'placing') {
      const remaining = 3 - piecesPlaced[currentPlayer]
      if (gameMode && gameMode.startsWith('bot')) {
        return currentPlayer === 'X' ? `Place your pieces (${remaining} left)` : 'AI is placing...'
      }
      return `Player ${currentPlayer}: Place pieces (${remaining} left)`
    } else {
      if (gameMode && gameMode.startsWith('bot')) {
        return currentPlayer === 'X' ? 'Select and move your piece' : 'AI is moving...'
      }
      return `Player ${currentPlayer}: Select and move piece`
    }
  }

  const getPlayerIcon = (player) => {
    return player === 'X' ? '✕' : '◯'
  }

  return (
    <div className="player-display">
      <div className="game-info">
        <div className="status-message">
          <span className={`status-text ${gameStatus}`}>
            {getStatusMessage()}
          </span>
        </div>
        
        {gameStatus === 'playing' && (
          <div className="current-player">
            <div className="players-row">
              <div className={`player-indicator ${currentPlayer === 'X' ? 'active' : ''}`}>
                <span className="player-icon x">{getPlayerIcon('X')}</span>
                <span className="player-label">
                  {gameMode === 'bot' ? 'You' : 'Player X'}
                </span>
              </div>
              
              <div className="vs-divider">VS</div>
              
              <div className={`player-indicator ${currentPlayer === 'O' ? 'active' : ''}`}>
                <span className="player-icon o">{getPlayerIcon('O')}</span>
                <span className="player-label">
                  {gameMode === 'bot' ? 'AI' : 'Player O'}
                </span>
              </div>
            </div>
          </div>
        )}
        
        <div className="game-info-row">
          <div className="game-mode-badge">
            <span className="mode-text">
              {gameMode && gameMode.startsWith('bot') ? `🤖 Playing vs ${gameMode === 'bot-easy' ? 'Easy' : 'Smart'} AI` : '👥 Playing with Friend'}
            </span>
          </div>
          
          <div className="phase-indicator">
            <span className="phase-text">
              {gamePhase === 'placing' ? '🎯 Placing Phase' : '🔄 Moving Phase'}
            </span>
          </div>
        </div>
        
        {gameStatus === 'playing' && (
          <div className="pieces-counter">
            <div className="piece-count">
              <span className="count-label">Player X:</span>
              <span className="count-value">{piecesPlaced.X}/3 pieces</span>
            </div>
            <div className="piece-count">
              <span className="count-label">{gameMode && gameMode.startsWith('bot') ? 'AI' : 'Player O'}:</span>
              <span className="count-value">{piecesPlaced.O}/3 pieces</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PlayerDisplay