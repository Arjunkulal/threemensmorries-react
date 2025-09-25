import { useState, useEffect } from 'react'
import './GameBoard.css'

const GameBoard = ({ 
  board, 
  onCellClick, 
  winningCombination, 
  gameStatus, 
  currentPlayer, 
  gameMode,
  gamePhase,
  selectedPiece,
  getAdjacentPositions
}) => {
  const [hoveredCell, setHoveredCell] = useState(null)
  const [animatingCells, setAnimatingCells] = useState(new Set())

  // Bot moves are now handled in App.jsx

  const handleCellClick = (index) => {
    if (gameMode && gameMode.startsWith('bot') && currentPlayer === 'O') return // Prevent clicking during AI turn
    
    setAnimatingCells(new Set([index]))
    setTimeout(() => {
      onCellClick(index)
      setAnimatingCells(new Set())
    }, 100)
  }

  const getCellClassName = (index) => {
    let className = 'cell'
    
    if (board[index]) {
      className += ` filled ${board[index].toLowerCase()}`
    }
    
    if (winningCombination.includes(index)) {
      className += ' winning'
    }
    
    if (selectedPiece === index) {
      className += ' selected'
    }
    
    if (gamePhase === 'moving' && selectedPiece !== null && 
        !board[index] && getAdjacentPositions(selectedPiece).includes(index)) {
      className += ' valid-move'
    }
    
    if (hoveredCell === index && gameStatus === 'playing') {
      if (gamePhase === 'placing' && !board[index]) {
        className += ' hovered'
      } else if (gamePhase === 'moving') {
        if (board[index] === currentPlayer) {
          className += ' hovered-piece'
        } else if (selectedPiece !== null && !board[index] && 
                   getAdjacentPositions(selectedPiece).includes(index)) {
          className += ' hovered-move'
        }
      }
    }
    
    if (animatingCells.has(index)) {
      className += ' animating'
    }
    
    // Make cells clickable based on game phase
    if (gameStatus === 'playing' && (!gameMode || !gameMode.startsWith('bot')) || (gameMode && gameMode.startsWith('bot') && currentPlayer === 'X')) {
      if (gamePhase === 'placing' && !board[index]) {
        className += ' clickable'
      } else if (gamePhase === 'moving') {
        if (board[index] === currentPlayer || 
            (selectedPiece !== null && !board[index] && getAdjacentPositions(selectedPiece).includes(index))) {
          className += ' clickable'
        }
      }
    }
    
    return className
  }

  return (
    <div className="game-board">
      <div className="board-grid">
        {board.map((cell, index) => (
          <div
            key={index}
            className={getCellClassName(index)}
            onClick={() => handleCellClick(index)}
            onMouseEnter={() => setHoveredCell(index)}
            onMouseLeave={() => setHoveredCell(null)}
          >
            {cell && (
              <span className="cell-content">
                {cell}
              </span>
            )}
            {hoveredCell === index && !cell && gameStatus === 'playing' && gamePhase === 'placing' && (
              <span className="hover-preview">
                {currentPlayer}
              </span>
            )}
            {gamePhase === 'moving' && selectedPiece !== null && !cell && 
             getAdjacentPositions(selectedPiece).includes(index) && (
              <span className="move-indicator">
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default GameBoard