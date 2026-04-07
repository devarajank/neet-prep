import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

const OPTION_LABELS = ["A", "B", "C", "D"];

export default function ResultsScreen({ route, navigation }) {
  const { score, total, topic, answers, questions } = route.params;
  const percentage = Math.round((score / total) * 100);
  const wrongAnswers = answers.filter((a) => !a.isCorrect);

  const getGrade = () => {
    if (percentage >= 90) return { text: "Excellent!", color: "#10B981" };
    if (percentage >= 70) return { text: "Good Job!", color: "#3B82F6" };
    if (percentage >= 50) return { text: "Keep Practicing", color: "#F59E0B" };
    return { text: "Needs Improvement", color: "#EF4444" };
  };

  const grade = getGrade();

  const handleRetryWrong = () => {
    if (wrongAnswers.length === 0) return;
    const wrongQuestions = wrongAnswers.map(
      (a) => questions[a.questionIndex]
    );
    navigation.replace("Quiz", {
      questions: wrongQuestions,
      topic: `${topic} (Retry)`,
    });
  };

  const handleNewQuiz = () => {
    navigation.popToTop();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Score Card */}
        <View style={styles.scoreCard}>
          <Text style={styles.topicText}>{topic}</Text>
          <Text style={[styles.scoreNumber, { color: grade.color }]}>
            {score}/{total}
          </Text>
          <Text style={styles.percentage}>{percentage}%</Text>
          <Text style={[styles.gradeText, { color: grade.color }]}>
            {grade.text}
          </Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { borderColor: "#10B981" }]}>
            <Text style={[styles.statNumber, { color: "#10B981" }]}>
              {score}
            </Text>
            <Text style={styles.statLabel}>Correct</Text>
          </View>
          <View style={[styles.statBox, { borderColor: "#EF4444" }]}>
            <Text style={[styles.statNumber, { color: "#EF4444" }]}>
              {total - score}
            </Text>
            <Text style={styles.statLabel}>Wrong</Text>
          </View>
          <View style={[styles.statBox, { borderColor: "#3B82F6" }]}>
            <Text style={[styles.statNumber, { color: "#3B82F6" }]}>
              {total}
            </Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>

        {/* Wrong Answers Review */}
        {wrongAnswers.length > 0 && (
          <View style={styles.reviewSection}>
            <Text style={styles.reviewTitle}>
              Review Wrong Answers ({wrongAnswers.length})
            </Text>
            {wrongAnswers.map((answer, idx) => {
              const q = questions[answer.questionIndex];
              return (
                <View key={idx} style={styles.reviewCard}>
                  <Text style={styles.reviewQuestion}>
                    Q{idx + 1}. {q.question}
                  </Text>
                  <Text style={styles.yourAnswer}>
                    Your answer: {OPTION_LABELS[answer.selected]}.{" "}
                    {q.options[answer.selected]}
                  </Text>
                  <Text style={styles.correctAnswerText}>
                    Correct: {OPTION_LABELS[answer.correct]}.{" "}
                    {q.options[answer.correct]}
                  </Text>
                  <Text style={styles.reviewExplanation}>{q.explanation}</Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.buttonRow}>
        {wrongAnswers.length > 0 && (
          <TouchableOpacity
            style={styles.retryButton}
            onPress={handleRetryWrong}
            activeOpacity={0.8}
          >
            <Text style={styles.retryButtonText}>
              Retry Wrong ({wrongAnswers.length})
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[
            styles.newQuizButton,
            wrongAnswers.length === 0 && { flex: 1 },
          ]}
          onPress={handleNewQuiz}
          activeOpacity={0.8}
        >
          <Text style={styles.newQuizButtonText}>New Quiz</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  scrollContent: {
    padding: 20,
    paddingTop: 70,
    paddingBottom: 20,
  },
  scoreCard: {
    backgroundColor: "#1E293B",
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#334155",
    marginBottom: 20,
  },
  topicText: {
    color: "#94A3B8",
    fontSize: 16,
    marginBottom: 12,
  },
  scoreNumber: {
    fontSize: 64,
    fontWeight: "800",
  },
  percentage: {
    color: "#CBD5E1",
    fontSize: 24,
    fontWeight: "600",
    marginTop: 4,
  },
  gradeText: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#1E293B",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    borderWidth: 2,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: "800",
  },
  statLabel: {
    color: "#94A3B8",
    fontSize: 13,
    marginTop: 4,
  },
  reviewSection: {
    marginTop: 8,
  },
  reviewTitle: {
    color: "#F1F5F9",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 14,
  },
  reviewCard: {
    backgroundColor: "#1E293B",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#EF4444",
  },
  reviewQuestion: {
    color: "#E2E8F0",
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 22,
    marginBottom: 8,
  },
  yourAnswer: {
    color: "#FCA5A5",
    fontSize: 13,
    marginBottom: 4,
  },
  correctAnswerText: {
    color: "#6EE7B7",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  reviewExplanation: {
    color: "#94A3B8",
    fontSize: 13,
    lineHeight: 20,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 36,
    paddingTop: 12,
  },
  retryButton: {
    flex: 1,
    backgroundColor: "#7F1D1D",
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#EF4444",
  },
  retryButtonText: {
    color: "#FCA5A5",
    fontSize: 16,
    fontWeight: "700",
  },
  newQuizButton: {
    flex: 1,
    backgroundColor: "#3B82F6",
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },
  newQuizButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
