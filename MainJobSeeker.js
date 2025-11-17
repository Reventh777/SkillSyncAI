// MainJobSeeker.js
import React, { useState, useRef, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width, height } = Dimensions.get("window");
const STAR_COUNT = 30;

const jobList = [
  "Software Engineer","Data Scientist","Product Manager","UX Designer","UI Designer",
  "Web Developer","Mobile Developer","Cybersecurity Analyst","Cloud Engineer",
  "DevOps Engineer","Teacher","Nurse","Doctor",
];

const Star = ({ top, left, size }) => {
  const anim = useRef(new Animated.Value(Math.random())).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 1000 + Math.random() * 2000, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 1000 + Math.random() * 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return <Animated.View style={{ position: "absolute", top, left, width: size, height: size, borderRadius: size / 2, backgroundColor: "#ff0000", opacity: anim }} />;
};

export default function MainJobSeeker({ route }) {
  const { role } = route.params || {};
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [skills, setSkills] = useState([]);
  const [professionalData, setProfessionalData] = useState(null);

  const starsAnim = useRef(new Animated.Value(0)).current;
  const cursorAnim = useRef(new Animated.Value(1)).current;

  // cursor blink
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(cursorAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(cursorAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // stars animation
  useEffect(() => {
    Animated.loop(
      Animated.timing(starsAnim, { toValue: 1, duration: 15000, useNativeDriver: true })
    ).start();
  }, []);

  const stars = useRef(
    Array.from({ length: STAR_COUNT }).map((_, i) => ({
      top: Math.random() * height * 0.8,
      left: Math.random() * width,
      size: Math.random() * 3 + 1,
      key: i,
    }))
  ).current;

  const handleChange = (text) => {
    setQuery(text);
    if (!text.trim()) return setSuggestions([]);
    const filtered = jobList.filter((job) => job.toLowerCase().includes(text.toLowerCase()));
    setSuggestions(filtered);
  };

  const handleSelect = (job) => {
    setQuery(job);
    setSuggestions([]);
    fetchSkills(job);
  };

  const fetchSkills = async (jobTitle = query) => {
    if (!jobTitle.trim()) return;

    setLoading(true);
    setSkills([]);
    setProfessionalData(null);

    const API_KEY = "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";

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${API_KEY}` },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            { role: "system", content: "You are a career coach. Return 7–10 skills for a job. Format: Skill - short description, one per line." },
            { role: "user", content: `List 7–10 skills for: ${jobTitle}` },
          ],
          max_tokens: 400,
        }),
      });

      const data = await response.json();
      const text = data?.choices?.[0]?.message?.content || "";

      const parsedSkills = text.split("\n").map((line) => {
        const [name, description] = line.split("-").map((s) => s?.trim() || "");
        return { name, description };
      }).filter(s => s.name);

      setSkills(parsedSkills);

      // Load professional data from AsyncStorage
      const stored = await AsyncStorage.getItem("professionalData");
      if (stored) {
        const profArray = JSON.parse(stored);
        const match = profArray.find((p) => p.job === jobTitle.toLowerCase());
        if (match) setProfessionalData(match);
      }

    } catch (e) {
      console.log("Error fetching skills", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      {stars.map((s) => <Star key={s.key} {...s} />)}

      <Text style={styles.title}>Job Seeker</Text>

      <View style={styles.searchWrapper}>
        <TextInput style={styles.input} placeholder="Enter job title..." placeholderTextColor="#ccc" value={query} onChangeText={handleChange} />
        <TouchableOpacity onPress={() => fetchSkills()}>
          <FontAwesome name="search" size={24} color="#ff0000" />
        </TouchableOpacity>
      </View>

      {suggestions.length > 0 && (
        <View style={styles.dropdown}>
          {suggestions.map((s, i) => (
            <TouchableOpacity key={i} onPress={() => handleSelect(s)} style={styles.suggestionItem}>
              <Text style={styles.suggestionText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {loading && <ActivityIndicator color="#ff0000" size="large" style={{ marginTop: 20 }} />}

      <ScrollView style={{ marginTop: 20 }} contentContainerStyle={{ paddingBottom: 60 }}>
        {skills.map((s, idx) => (
          <Text key={idx} style={styles.skillText}>{s.name} - {s.description}</Text>
        ))}

        {professionalData && (
          <View style={styles.profBox}>
            <Text style={styles.profTitle}>Professional Ratings</Text>
            {professionalData.skills?.map((s, i) => (
              <Text key={i} style={styles.profSkill}>{s.name} ⭐ {s.rating}/10</Text>
            ))}
            {professionalData.comment && <Text style={styles.commentText}>Comment: {professionalData.comment}</Text>}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#111", padding: 20 },
  title: { fontSize: 28, fontWeight: "bold", color: "#ff0000", textAlign: "center", marginBottom: 20 },
  searchWrapper: { flexDirection: "row", borderWidth: 2, borderColor: "#ff0000", borderRadius: 10, padding: 10, alignItems: "center" },
  input: { flex: 1, color: "#fff", fontSize: 16 },
  dropdown: { backgroundColor: "#222", borderRadius: 8, marginTop: 5 },
  suggestionItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: "#555" },
  suggestionText: { color: "#fff" },
  skillText: { color: "#fff", fontSize: 16, marginVertical: 5 },
  profBox: { marginTop: 20, padding: 15, backgroundColor: "#222", borderRadius: 12 },
  profTitle: { fontSize: 20, color: "#ff0000", fontWeight: "bold", marginBottom: 10 },
  profSkill: { color: "#fff", marginBottom: 5 },
  commentText: { color: "#ccc", marginTop: 10 },
});
