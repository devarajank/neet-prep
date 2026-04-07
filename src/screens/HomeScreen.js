import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { generateQuiz } from "../services/gemini";

const SUBJECTS = [
  { label: "Physics", icon: "⚡", color: "#3B82F6" },
  { label: "Chemistry", icon: "🧪", color: "#10B981" },
  { label: "Biology", icon: "🧬", color: "#8B5CF6" },
];

export default function HomeScreen({ navigation }) {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const handleStartQuiz = async () => {
    const trimmed = topic.trim();
    if (!trimmed) {
      Alert.alert("Enter a topic", "Please type a NEET topic to start the quiz.");
      return;
    }

    setLoading(true);
    try {
      const fullTopic = selectedSubject
        ? `${selectedSubject} - ${trimmed}`
        : trimmed;
      const questions = await generateQuiz(fullTopic);
      navigation.navigate("Quiz", { questions, topic: trimmed });
    } catch (err) {
      console.error(err);
      Alert.alert(
        "Error",
        "Failed to generate quiz. Please check your internet connection and API key."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.header}>
        <Text style={styles.title}>NEET Prep</Text>
        <Text style={styles.subtitle}>Type any topic. Get 30 MCQs instantly.</Text>
      </View>

      <View style={styles.subjectRow}>
        {SUBJECTS.map((s) => (
          <TouchableOpacity
            key={s.label}
            style={[
              styles.subjectChip,
              { borderColor: s.color },
              selectedSubject === s.label && { backgroundColor: s.color },
            ]}
            onPress={() =>
              setSelectedSubject(selectedSubject === s.label ? null : s.label)
            }
          >
            <Text
              style={[
                styles.subjectText,
                { color: selectedSubject === s.label ? "#FFF" : s.color },
              ]}
            >
              {s.icon} {s.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder='e.g. "Electric Field" or "Mitosis"'
          placeholderTextColor="#999"
          value={topic}
          onChangeText={setTopic}
          onSubmitEditing={handleStartQuiz}
          returnKeyType="go"
          editable={!loading}
          autoCapitalize="words"
        />
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleStartQuiz}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color="#FFF" size="small" />
            <Text style={styles.buttonText}>  Generating quiz...</Text>
          </View>
        ) : (
          <Text style={styles.buttonText}>Start Quiz</Text>
        )}
      </TouchableOpacity>

      {loading && (
        <Text style={styles.hint}>
          Generating 30 NEET-level MCQs on "{topic}"...{"\n"}This takes a few seconds.
        </Text>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Powered by Google Gemini AI
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 42,
    fontWeight: "800",
    color: "#FFF",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 8,
  },
  subjectRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginBottom: 24,
  },
  subjectChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
  },
  subjectText: {
    fontSize: 14,
    fontWeight: "600",
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#1E293B",
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 18,
    fontSize: 18,
    color: "#FFF",
    borderWidth: 1,
    borderColor: "#334155",
  },
  button: {
    backgroundColor: "#3B82F6",
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },
  buttonDisabled: {
    backgroundColor: "#1E40AF",
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "700",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  hint: {
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 16,
    fontSize: 14,
    lineHeight: 22,
  },
  footer: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
  },
  footerText: {
    color: "#475569",
    textAlign: "center",
    fontSize: 12,
  },
});
