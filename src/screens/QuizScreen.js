import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
} from "react-native";

const OPTION_LABELS = ["A", "B", "C", "D"];

export default function QuizScreen({ route, navigation }) {
  const { questions, topic } = route.params;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]); // track all answers for results
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const question = questions[currentIndex];
  const isCorrect = selectedOption === question.correct;
  const progress = (currentIndex + 1) / questions.length;

  const handleSelect = (index) => {
    if (answered) return;
    setSelectedOption(index);
    setAnswered(true);

    const correct = index === question.correct;
    if (correct) setScore((s) => s + 1);

    setAnswers((prev) => [
      ...prev,
      {
        questionIndex: currentIndex,
        selected: index,
        correct: question.correct,
        isCorrect: correct,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex === questions.length - 1) {
      navigation.replace("Results", {
        score,
        total: questions.length,
        topic,
        answers,
        questions,
      });
      return;
    }

    // Fade transition
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setAnswered(false);
    }, 150);
  };

  const getOptionStyle = (index) => {
    if (!answered) {
      return selectedOption === index
        ? styles.optionSelected
        : styles.optionDefault;
    }
    if (index === question.correct) return styles.optionCorrect;
    if (index === selectedOption && !isCorrect) return styles.optionWrong;
    return styles.optionDefault;
  };

  const getOptionTextColor = (index) => {
    if (!answered) return "#E2E8F0";
    if (index === question.correct) return "#FFF";
    if (index === selectedOption && !isCorrect) return "#FFF";
    return "#94A3B8";
  };

  return (
    <View style={styles.container}>
      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressRow}>
          <Text style={styles.progressText}>
            {currentIndex + 1} / {questions.length}
          </Text>
          <Text style={styles.scoreText}>Score: {score}</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.topicLabel}>{topic}</Text>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Question */}
          <View style={styles.questionCard}>
            <Text style={styles.questionText}>{question.question}</Text>
          </View>

          {/* Options */}
          {question.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.option, getOptionStyle(index)]}
              onPress={() => handleSelect(index)}
              activeOpacity={answered ? 1 : 0.7}
              disabled={answered}
            >
              <View style={styles.optionLabelBadge}>
                <Text style={styles.optionLabel}>{OPTION_LABELS[index]}</Text>
              </View>
              <Text
                style={[
                  styles.optionText,
                  { color: getOptionTextColor(index) },
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}

          {/* Explanation */}
          {answered && (
            <View
              style={[
                styles.explanationCard,
                isCorrect ? styles.explanationCorrect : styles.explanationWrong,
              ]}
            >
              <Text style={styles.explanationTitle}>
                {isCorrect ? "Correct!" : "Incorrect"}
              </Text>
              {!isCorrect && (
                <Text style={styles.correctAnswer}>
                  Correct answer: {OPTION_LABELS[question.correct]}.{" "}
                  {question.options[question.correct]}
                </Text>
              )}
              <Text style={styles.explanationText}>{question.explanation}</Text>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* Next button */}
      {answered && (
        <TouchableOpacity
          style={styles.nextButton}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={styles.nextButtonText}>
            {currentIndex === questions.length - 1
              ? "View Results"
              : "Next Question →"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 12,
  },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  progressText: {
    color: "#94A3B8",
    fontSize: 14,
    fontWeight: "600",
  },
  scoreText: {
    color: "#3B82F6",
    fontSize: 14,
    fontWeight: "700",
  },
  progressBar: {
    height: 6,
    backgroundColor: "#1E293B",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#3B82F6",
    borderRadius: 3,
  },
  topicLabel: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 6,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  questionCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#334155",
  },
  questionText: {
    color: "#F1F5F9",
    fontSize: 17,
    lineHeight: 26,
    fontWeight: "500",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 2,
  },
  optionDefault: {
    backgroundColor: "#1E293B",
    borderColor: "#334155",
  },
  optionSelected: {
    backgroundColor: "#1E3A5F",
    borderColor: "#3B82F6",
  },
  optionCorrect: {
    backgroundColor: "#064E3B",
    borderColor: "#10B981",
  },
  optionWrong: {
    backgroundColor: "#7F1D1D",
    borderColor: "#EF4444",
  },
  optionLabelBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#334155",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  optionLabel: {
    color: "#CBD5E1",
    fontWeight: "700",
    fontSize: 14,
  },
  optionText: {
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  explanationCard: {
    borderRadius: 14,
    padding: 18,
    marginTop: 8,
    borderWidth: 1,
  },
  explanationCorrect: {
    backgroundColor: "#052E16",
    borderColor: "#166534",
  },
  explanationWrong: {
    backgroundColor: "#450A0A",
    borderColor: "#991B1B",
  },
  explanationTitle: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
  },
  correctAnswer: {
    color: "#FCA5A5",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  explanationText: {
    color: "#D1D5DB",
    fontSize: 14,
    lineHeight: 22,
  },
  nextButton: {
    backgroundColor: "#3B82F6",
    marginHorizontal: 20,
    marginBottom: 36,
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },
  nextButtonText: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "700",
  },
});
