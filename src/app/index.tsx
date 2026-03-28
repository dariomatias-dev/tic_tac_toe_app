import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Animated,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const BOARD_SIZE = width * 0.9;
const CELL_SIZE = (BOARD_SIZE - 40) / 3;

interface IScores {
  player: number;
  computer: number;
}

type Symbol = "X" | "O" | null;

const App = () => {
  const [loading, setLoading] = useState(true);
  const [board, setBoard] = useState<Symbol[]>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState<boolean>(true);
  const [scores, setScores] = useState<IScores>({ player: 0, computer: 0 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setTimeout(() => {
      setLoading(false);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }).start();
    }, 1200);
  }, []);

  useEffect(() => {
    if (!isPlayerTurn && !gameOver) {
      const timeout = setTimeout(() => {
        const bestMove = getBestMove(board);
        if (bestMove !== -1) makeMove(bestMove, "O");
      }, 600);
      return () => clearTimeout(timeout);
    }
  }, [isPlayerTurn, gameOver]);

  const checkWinner = (squares: Symbol[]): Symbol | "Draw" | null => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (const [a, b, c] of lines) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c])
        return squares[a];
    }
    return squares.includes(null) ? null : "Draw";
  };

  const minimax = (
    currentBoard: Symbol[],
    depth: number,
    isMaximizing: boolean,
  ): number => {
    const result = checkWinner(currentBoard);
    if (result === "O") return 10 - depth;
    if (result === "X") return depth - 10;
    if (result === "Draw") return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === null) {
          currentBoard[i] = "O";
          bestScore = Math.max(
            minimax(currentBoard, depth + 1, false),
            bestScore,
          );
          currentBoard[i] = null;
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === null) {
          currentBoard[i] = "X";
          bestScore = Math.min(
            minimax(currentBoard, depth + 1, true),
            bestScore,
          );
          currentBoard[i] = null;
        }
      }
      return bestScore;
    }
  };

  const getBestMove = (currentBoard: Symbol[]): number => {
    let bestScore = -Infinity;
    let move = -1;
    for (let i = 0; i < 9; i++) {
      if (currentBoard[i] === null) {
        currentBoard[i] = "O";
        const score = minimax(currentBoard, 0, false);
        currentBoard[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setGameOver(false);
  };

  const fullReset = () => {
    setScores({ player: 0, computer: 0 });
    resetGame();
  };

  const makeMove = (index: number, player: Symbol) => {
    if (board[index] || gameOver) return;
    const newBoard = [...board];
    newBoard[index] = player;
    setBoard(newBoard);

    const result = checkWinner(newBoard);
    if (result) {
      setGameOver(true);
      if (result === "X") setScores((p) => ({ ...p, player: p.player + 1 }));
      if (result === "O")
        setScores((p) => ({ ...p, computer: p.computer + 1 }));
      setTimeout(resetGame, 2000);
    } else {
      setIsPlayerTurn(player === "O");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>JOGO DA VELHA</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          <View style={styles.header}>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>VOCÊ</Text>
              <Text style={styles.scoreValue}>{scores.player}</Text>
            </View>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>CPU</Text>
              <Text style={styles.scoreValue}>{scores.computer}</Text>
            </View>
          </View>

          <View style={styles.board}>
            {board.map((cell, index) => (
              <TouchableOpacity
                key={index}
                activeOpacity={0.8}
                style={[styles.cell, cell !== null && styles.cellActive]}
                onPress={() => isPlayerTurn && makeMove(index, "X")}
              >
                <Text
                  style={[
                    styles.cellText,
                    { color: cell === "X" ? "#000" : "#FF3B30" },
                  ]}
                >
                  {cell}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.footerContainer}>
            <View style={styles.statusFooter}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: gameOver
                      ? "#FF9500"
                      : isPlayerTurn
                        ? "#007AFF"
                        : "#FF3B30",
                  },
                ]}
              />
              <Text style={styles.statusText}>
                {gameOver
                  ? "FIM DA RODADA"
                  : isPlayerTurn
                    ? "SUA VEZ"
                    : "CPU PENSANDO"}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.resetButton}
              onPress={fullReset}
              activeOpacity={0.7}
            >
              <Text style={styles.resetButtonText}>REINICIAR TUDO</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 20,
    fontSize: 12,
    letterSpacing: 6,
    fontWeight: "700",
    color: "#000",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 50,
  },
  header: {
    flexDirection: "row",
    width: BOARD_SIZE,
    justifyContent: "space-between",
  },
  scoreBox: {
    alignItems: "center",
    width: "45%",
    paddingVertical: 20,
    borderRadius: 24,
    backgroundColor: "#F8F8FA",
    borderWidth: 1,
    borderColor: "#F2F2F7",
  },
  scoreLabel: {
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: "800",
    color: "#A1A1A6",
    marginBottom: 6,
  },
  scoreValue: {
    fontSize: 34,
    fontWeight: "300",
    color: "#000",
  },
  board: {
    width: BOARD_SIZE,
    height: BOARD_SIZE,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignContent: "center",
    gap: 12,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.2,
    borderColor: "#F2F2F7",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  cellActive: {
    borderColor: "#E5E5EA",
    backgroundColor: "#FAFAFA",
  },
  cellText: {
    fontSize: 48,
    fontWeight: "200",
  },
  footerContainer: {
    alignItems: "center",
    width: BOARD_SIZE,
    gap: 25,
  },
  statusFooter: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F2F7",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 40,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    color: "#000",
  },
  resetButton: {
    width: "100%",
    paddingVertical: 18,
    borderRadius: 20,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  resetButtonText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 3,
    color: "#FFF",
  },
});

export default App;
