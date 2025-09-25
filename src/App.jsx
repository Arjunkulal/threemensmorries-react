import { useState, useEffect } from 'react'
import GameBoard from './components/GameBoard'
import PlayerDisplay from './components/PlayerDisplay'
import GameModeSelector from './components/GameModeSelector'
import './App.css'

function App() {
  const [gameMode, setGameMode] = useState(null) // null, 'friend', 'bot-easy', 'bot-hard'
  const [currentPlayer, setCurrentPlayer] = useState('X')
  const [board, setBoard] = useState(Array(9).fill(null))
  const [gameStatus, setGameStatus] = useState('playing') // 'playing', 'won', 'draw'
  const [winner, setWinner] = useState(null)
  const [winningCombination, setWinningCombination] = useState([])
  const [gamePhase, setGamePhase] = useState('placing') // 'placing' or 'moving'
  const [piecesPlaced, setPiecesPlaced] = useState({ X: 0, O: 0 })
  const [selectedPiece, setSelectedPiece] = useState(null)

  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ]

  const checkWinner = (boardState) => {
    for (let combination of winningCombinations) {
      const [a, b, c] = combination
      if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
        return { winner: boardState[a], combination }
      }
    }
    return null
  }

  const getAdjacentPositions = (index) => {
    const adjacencyMap = {
      0: [1, 3, 4],
      1: [0, 2, 4],
      2: [1, 4, 5],
      3: [0, 4, 6],
      4: [0, 1, 2, 3, 5, 6, 7, 8], // center connects to all
      5: [2, 4, 8],
      6: [3, 4, 7],
      7: [4, 6, 8],
      8: [4, 5, 7]
    }
    return adjacencyMap[index] || []
  }

  const makeMove = (index) => {
    if (gameStatus !== 'playing') return

    if (gamePhase === 'placing') {
      // Placing phase: can only place on empty cells
      if (board[index] || piecesPlaced[currentPlayer] >= 3) return

      const newBoard = [...board]
      newBoard[index] = currentPlayer
      setBoard(newBoard)

      const newPiecesPlaced = { ...piecesPlaced }
      newPiecesPlaced[currentPlayer]++
      setPiecesPlaced(newPiecesPlaced)

      const result = checkWinner(newBoard)
      if (result) {
        setWinner(result.winner)
        setWinningCombination(result.combination)
        setGameStatus('won')
        return
      }

      // Switch turns first
      const nextPlayer = currentPlayer === 'X' ? 'O' : 'X'
      setCurrentPlayer(nextPlayer)

      // Check if we should switch to moving phase after this move
      if (newPiecesPlaced.X === 3 && newPiecesPlaced.O === 3) {
        setGamePhase('moving')
      }
    } else {
      // Moving phase: select piece to move or move selected piece
      if (selectedPiece === null) {
        // Select a piece to move
        if (board[index] === currentPlayer) {
          setSelectedPiece(index)
        }
      } else {
        if (index === selectedPiece) {
          // Deselect the piece
          setSelectedPiece(null)
        } else if (board[index] === null && getAdjacentPositions(selectedPiece).includes(index)) {
          // Move the piece to adjacent empty cell
          const newBoard = [...board]
          newBoard[selectedPiece] = null
          newBoard[index] = currentPlayer
          setBoard(newBoard)
          setSelectedPiece(null)

          const result = checkWinner(newBoard)
          if (result) {
            setWinner(result.winner)
            setWinningCombination(result.combination)
            setGameStatus('won')
          } else {
            setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X')
          }
        } else if (board[index] === currentPlayer) {
          // Select a different piece
          setSelectedPiece(index)
        }
      }
    }
  }

  const resetGame = () => {
    setBoard(Array(9).fill(null))
    setCurrentPlayer('X')
    setGameStatus('playing')
    setWinner(null)
    setWinningCombination([])
    setGamePhase('placing')
    setPiecesPlaced({ X: 0, O: 0 })
    setSelectedPiece(null)
  }

  const startNewGame = (mode) => {
    setGameMode(mode)
    resetGame()
  }

  // Enhanced Bot AI logic
  const evaluatePosition = (boardState, player) => {
    let score = 0
    
    // Check each winning combination
    for (let combination of winningCombinations) {
      const [a, b, c] = combination
      const pieces = [boardState[a], boardState[b], boardState[c]]
      const playerPieces = pieces.filter(p => p === player).length
      const opponentPieces = pieces.filter(p => p === (player === 'O' ? 'X' : 'O')).length
      const emptySpaces = pieces.filter(p => p === null).length
      
      if (playerPieces === 3) {
        score += 1000 // Winning position
      } else if (playerPieces === 2 && emptySpaces === 1) {
        score += 100 // One move away from winning
      } else if (playerPieces === 1 && emptySpaces === 2) {
        score += 10 // Good potential
      }
      
      if (opponentPieces === 2 && emptySpaces === 1) {
        score -= 200 // Must block opponent
      } else if (opponentPieces === 1 && emptySpaces === 2) {
        score -= 5 // Opponent has potential
      }
    }
    
    return score
  }

  const getBestPlacementMove = () => {
    const emptyCells = board.map((cell, index) => cell === null ? index : null).filter(cell => cell !== null)
    
    // Easy bot - more random, less strategic
    if (gameMode === 'bot-easy') {
      // 40% chance to make a random move
      if (Math.random() < 0.4) {
        return emptyCells[Math.floor(Math.random() * emptyCells.length)]
      }
      
      // Still check for immediate wins or blocks, but with reduced priority
      for (let move of emptyCells) {
        const testBoard = [...board]
        testBoard[move] = 'O'
        const result = checkWinner(testBoard)
        if (result && result.winner === 'O') {
          return move // Take winning move
        }
      }
      
      // Sometimes block opponent (60% chance)
      if (Math.random() < 0.6) {
        for (let move of emptyCells) {
          const blockBoard = [...board]
          blockBoard[move] = 'X'
          const blockResult = checkWinner(blockBoard)
          if (blockResult && blockResult.winner === 'X') {
            return move // Block opponent
          }
        }
      }
      
      // Prefer center and corners but not as strongly
      const preferredMoves = []
      if (emptyCells.includes(4)) preferredMoves.push(4) // Center
      preferredMoves.push(...emptyCells.filter(cell => [0, 2, 6, 8].includes(cell))) // Corners
      
      if (preferredMoves.length > 0) {
        return preferredMoves[Math.floor(Math.random() * preferredMoves.length)]
      }
      
      return emptyCells[Math.floor(Math.random() * emptyCells.length)]
    }
    
    // Hard bot - full strategic logic
    let bestMove = -1
    let bestScore = -Infinity
    
    for (let move of emptyCells) {
      const testBoard = [...board]
      testBoard[move] = 'O'
      
      // Check if this move wins immediately
      const result = checkWinner(testBoard)
      if (result && result.winner === 'O') {
        return move // Take winning move immediately
      }
      
      // Check if we need to block opponent from winning
      const blockBoard = [...board]
      blockBoard[move] = 'X'
      const blockResult = checkWinner(blockBoard)
      if (blockResult && blockResult.winner === 'X') {
        return move // Block opponent's winning move
      }
      
      // Evaluate position strength
      let score = evaluatePosition(testBoard, 'O')
      
      // Position preferences
      if (move === 4) score += 50 // Center is very valuable
      else if ([0, 2, 6, 8].includes(move)) score += 20 // Corners are good
      else score += 5 // Edges are okay
      
      // Prefer positions that create multiple threats
      let threats = 0
      for (let combination of winningCombinations) {
        if (combination.includes(move)) {
          const otherPositions = combination.filter(pos => pos !== move)
          const canComplete = otherPositions.every(pos => board[pos] === null || board[pos] === 'O')
          if (canComplete) threats++
        }
      }
      score += threats * 15
      
      if (score > bestScore) {
        bestScore = score
        bestMove = move
      }
    }
    
    return bestMove !== -1 ? bestMove : emptyCells[Math.floor(Math.random() * emptyCells.length)]
  }

  const getBestMovingMove = () => {
    const botPieces = board.map((cell, index) => cell === 'O' ? index : null).filter(piece => piece !== null)
    
    // Easy bot - more random moves
    if (gameMode === 'bot-easy') {
      // 50% chance to make a random move
      if (Math.random() < 0.5) {
        for (let pieceIndex of botPieces) {
          const adjacentCells = getAdjacentPositions(pieceIndex)
          const validMoves = adjacentCells.filter(cellIndex => board[cellIndex] === null)
          if (validMoves.length > 0) {
            return { from: pieceIndex, to: validMoves[Math.floor(Math.random() * validMoves.length)] }
          }
        }
      }
      
      // Check for immediate wins
      for (let pieceIndex of botPieces) {
        const adjacentCells = getAdjacentPositions(pieceIndex)
        const validMoves = adjacentCells.filter(cellIndex => board[cellIndex] === null)
        
        for (let toIndex of validMoves) {
          const testBoard = [...board]
          testBoard[pieceIndex] = null
          testBoard[toIndex] = 'O'
          const result = checkWinner(testBoard)
          if (result && result.winner === 'O') {
            return { from: pieceIndex, to: toIndex }
          }
        }
      }
      
      // Make a simple valid move
      for (let pieceIndex of botPieces) {
        const adjacentCells = getAdjacentPositions(pieceIndex)
        const validMoves = adjacentCells.filter(cellIndex => board[cellIndex] === null)
        if (validMoves.length > 0) {
          return { from: pieceIndex, to: validMoves[0] }
        }
      }
      
      return null
    }
    
    // Hard bot - full strategic logic
    let bestFromMove = -1
    let bestToMove = -1
    let bestScore = -Infinity
    
    for (let pieceIndex of botPieces) {
      const adjacentCells = getAdjacentPositions(pieceIndex)
      const validMoves = adjacentCells.filter(cellIndex => board[cellIndex] === null)
      
      for (let toIndex of validMoves) {
        const testBoard = [...board]
        testBoard[pieceIndex] = null
        testBoard[toIndex] = 'O'
        
        // Check if this move wins immediately
        const result = checkWinner(testBoard)
        if (result && result.winner === 'O') {
          return { from: pieceIndex, to: toIndex } // Take winning move
        }
        
        // Check if we need to block opponent from winning next turn
        const opponentPieces = testBoard.map((cell, index) => cell === 'X' ? index : null).filter(piece => piece !== null)
        let mustBlock = false
        
        for (let oppPiece of opponentPieces) {
          const oppMoves = getAdjacentPositions(oppPiece)
          for (let oppMove of oppMoves) {
            if (testBoard[oppMove] === null) {
              const oppTestBoard = [...testBoard]
              oppTestBoard[oppPiece] = null
              oppTestBoard[oppMove] = 'X'
              const oppResult = checkWinner(oppTestBoard)
              if (oppResult && oppResult.winner === 'X') {
                mustBlock = true
                break
              }
            }
          }
          if (mustBlock) break
        }
        
        let score = evaluatePosition(testBoard, 'O')
        
        // Position value bonuses
        if (toIndex === 4) score += 30 // Center is valuable
        else if ([0, 2, 6, 8].includes(toIndex)) score += 15 // Corners
        
        // Penalty for leaving good positions
        if (pieceIndex === 4) score -= 20 // Don't leave center easily
        else if ([0, 2, 6, 8].includes(pieceIndex)) score -= 10
        
        // Bonus for creating multiple threats
        let threats = 0
        for (let combination of winningCombinations) {
          if (combination.includes(toIndex)) {
            const pieces = combination.map(pos => testBoard[pos])
            const oPieces = pieces.filter(p => p === 'O').length
            const empty = pieces.filter(p => p === null).length
            if (oPieces >= 1 && empty >= 1) threats++
          }
        }
        score += threats * 20
        
        if (mustBlock) score += 150 // High priority for blocking
        
        if (score > bestScore) {
          bestScore = score
          bestFromMove = pieceIndex
          bestToMove = toIndex
        }
      }
    }
    
    if (bestFromMove !== -1 && bestToMove !== -1) {
      return { from: bestFromMove, to: bestToMove }
    }
    
    // Fallback to random valid move
    for (let pieceIndex of botPieces) {
      const adjacentCells = getAdjacentPositions(pieceIndex)
      const validMoves = adjacentCells.filter(cellIndex => board[cellIndex] === null)
      if (validMoves.length > 0) {
        return { from: pieceIndex, to: validMoves[0] }
      }
    }
    
    return null
  }

  const makeBotMove = () => {
    if (gameStatus !== 'playing' || currentPlayer !== 'O' || (!gameMode.startsWith('bot'))) return

    setTimeout(() => {
      if (gamePhase === 'placing') {
        if (piecesPlaced.O < 3) {
          const bestMove = getBestPlacementMove()
          if (bestMove !== -1) {
            makeMove(bestMove)
          }
        }
      } else {
        // Bot moving phase
        if (selectedPiece === null) {
          // First select a piece to move
          const bestMove = getBestMovingMove()
          if (bestMove) {
            setSelectedPiece(bestMove.from)
            
            // Then automatically move it after a short visual delay
            setTimeout(() => {
              const newBoard = [...board]
              newBoard[bestMove.from] = null
              newBoard[bestMove.to] = 'O'
              setBoard(newBoard)
              setSelectedPiece(null)

              const result = checkWinner(newBoard)
              if (result) {
                setWinner(result.winner)
                setWinningCombination(result.combination)
                setGameStatus('won')
              } else {
                setCurrentPlayer('X')
              }
            }, 800)
          }
        }
      }
    }, 1200)
  }

  useEffect(() => {
    if (gameMode && gameMode.startsWith('bot') && currentPlayer === 'O' && gameStatus === 'playing') {
      makeBotMove()
    }
  }, [currentPlayer, gameMode, gameStatus, gamePhase])

  if (!gameMode) {
    return (
      <div className="app">
        <h1>Three Men's Morris</h1>
        <GameModeSelector onSelectMode={startNewGame} />
      </div>
    )
  }

  return (
    <div className="app">
      <h1>Three Men's Morris</h1>
      <PlayerDisplay 
        currentPlayer={currentPlayer}
        gameStatus={gameStatus}
        winner={winner}
        gameMode={gameMode}
        gamePhase={gamePhase}
        piecesPlaced={piecesPlaced}
      />
      <GameBoard 
        board={board}
        onCellClick={makeMove}
        winningCombination={winningCombination}
        gameStatus={gameStatus}
        currentPlayer={currentPlayer}
        gameMode={gameMode}
        gamePhase={gamePhase}
        selectedPiece={selectedPiece}
        getAdjacentPositions={getAdjacentPositions}
      />
      <div className="game-controls">
        <button onClick={resetGame} className="reset-button">
          Reset Game
        </button>
        <button onClick={() => setGameMode(null)} className="back-button">
          Back to Menu
        </button>
      </div>
    </div>
  )
}

export default App
