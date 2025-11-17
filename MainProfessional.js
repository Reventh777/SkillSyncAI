// MainProfessional.js
import React, { useState, useRef, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Animated,
  Dimensions,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { FontAwesome } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width, height } = Dimensions.get("window");
const STAR_COUNT = 30;

const professionList = [
  "Software Engineer","Data Scientist","Product Manager","UX Designer","UI Designer",
  "Graphic Designer","Web Developer","Mobile Developer","Cybersecurity Analyst",
  "Cloud Engineer","DevOps Engineer","Database Administrator","Systems Analyst",
  "Network Engineer","IT Support Specialist","QA Engineer","Machine Learning Engineer",
  "Business Analyst","Marketing Manager","Sales Manager","Financial Analyst",
  "Accountant","HR Manager","Project Coordinator","Content Writer","SEO Specialist",
  "Social Media Manager","Teacher","Nurse","Doctor",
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
  return <Animated.View style={{ position: "absolute", top, left, width: size, height: size, borderRadius: size / 2, backgroundColor: "#00ff00", opacity: anim }} />;
};

export default function MainProfessional() {
  const [job, setJob] = useState("");
  const [skills, setSkills] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [comment, setComment] = useState("");
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [loading, setLoading] = useState(false);

  const logoAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(logoAnim, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
        Animated.timing(logoAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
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

  const API_KEY = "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";

  const handleChange = (text) => {
    setJob(text);
    if (!text.trim()) return setSuggestions([]);
    const filtered = professionList.filter((p) => p.toLowerCase().includes(text.toLowerCase()));
    setSuggestions(filtered);
  };

  const handleSelect = (p) => {
    setJob(p);
    setSuggestions([]);
    fetchSkills(p);
  };

  const fetchSkills = async (jobTitle = job) => {
    if (!jobTitle.trim()) return Alert.alert("Enter a profession!");

    setLoading(true);
    setSkills([]);
    setComment("");
    setShowCommentBox(false);

    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${API_KEY}` },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            { role: "system", content: "Return 7–10 skills for this job. Format: Skill - description." },
            { role: "user", content: `List skills for: ${jobTitle}` }
          ],
          max_tokens: 400,
        }),
      });

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content || "";
      const parsedSkills = text.split("\n").map((line) => {
        const name = line.includes("-") ? line.split("-")[0].trim() : line.trim();
        return { name, rating: 5 };
      }).filter(s => s.name);

      setSkills(parsedSkills);
    } catch (e) {
      console.log("Error fetching skills", e);
      Alert.alert("Error fetching skills");
    } finally {
      setLoading(false);
    }
  };

  const updateRating = (i, val) => {
    const updated = [...skills];
    updated[i].rating = Math.round(val);
    setSkills(updated);
  };

  const handleSubmit = async () => {
    if (!job.trim() || skills.length === 0) return Alert.alert("Fetch skills first!");
    const newEntry = { job: job.toLowerCase(), skills, comment };
    const stored = await AsyncStorage.getItem("professionalData");
    const existing = stored ? JSON.parse(stored) : [];
    const filtered = existing.filter((x) => x.job !== newEntry.job);
    filtered.push(newEntry);
    await AsyncStorage.setItem("professionalData", JSON.stringify(filtered));
    Alert.alert("Saved successfully!");
    setJob(""); setSkills([]); setComment(""); setShowCommentBox(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={["#000", "#000"]} style={styles.container}>
        {stars.map((s) => <Star key={s.key} {...s} />)}

        <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
          <Animated.Text style={[styles.logo, { transform: [{ scale: logoAnim }] }]}>Professional</Animated.Text>

          <View style={styles.searchWrapper}>
            <TextInput style={styles.input} placeholder="Enter profession" placeholderTextColor="#0ef640" value={job} onChangeText={handleChange} />
            <TouchableOpacity onPress={() => fetchSkills()}>
              <FontAwesome name="search" size={24} color="#0ef640" />
            </TouchableOpacity>
          </View>

          {suggestions.length > 0 && (
            <View style={styles.dropdown}>
              {suggestions.map((s, i) => (
                <TouchableOpacity key={i} onPress={() => handleSelect(s)}>
                  <Text style={styles.suggestion}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {loading && <Text style={{ color: "#0ef640", margin: 20 }}>Fetching skills...</Text>}

          {skills.length > 0 && (
            <View style={styles.skillsBox}>
              {skills.map((s, i) => (
                <View key={i} style={styles.skillRow}>
                  <Text style={styles.skillText}>{s.name}</Text>
                  <Slider
                    style={{ width: 150 }}
                    minimumValue={1} maximumValue={10} step={1} value={s.rating}
                    minimumTrackTintColor="#0ef640" thumbTintColor="#00ff00"
                    onValueChange={(v) => updateRating(i, v)}
                  />
                  <Text style={styles.rating}>{s.rating}</Text>
                </View>
              ))}
              {!showCommentBox ? (
                <TouchableOpacity style={styles.commentBtn} onPress={() => setShowCommentBox(true)}>
                  <Text style={styles.commentText}>Add Comment</Text>
                </TouchableOpacity>
              ) : (
                <TextInput style={styles.commentInput} placeholder="Enter comment..." placeholderTextColor="#0ef640" value={comment} onChangeText={setComment} />
              )}
            </View>
          )}
        </ScrollView>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitText}>Submit</Text>
        </TouchableOpacity>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },
  logo: { fontSize: 35, color: "#0ef640", fontWeight: "bold", textAlign: "center", marginVertical: 20 },
  searchWrapper: { flexDirection: "row", alignItems: "center", borderWidth: 2, borderColor: "#0ef640", borderRadius: 12, padding: 10, marginHorizontal: 20 },
  input: { flex: 1, fontSize: 16, color: "#fff" },
  dropdown: { backgroundColor: "#00000070", borderRadius: 10, marginHorizontal: 20, marginTop: 5 },
  suggestion: { padding: 10, color: "#0ef640", borderBottomWidth: 1, borderBottomColor: "#0f0" },
  skillsBox: { backgroundColor: "#ffffff15", padding: 15, borderRadius: 12, margin: 20 },
  skillRow: { flexDirection: "row", alignItems: "center", marginVertical: 10 },
  skillText: { color: "#fff", flex: 1, fontSize: 16 },
  rating: { color: "#fff", width: 25, textAlign: "center" },
  commentBtn: { backgroundColor: "#00000040", padding: 10, borderRadius: 10, alignItems: "center", marginTop: 10 },
  commentText: { color: "#0ef640", fontWeight: "bold" },
  commentInput: { marginTop: 10, borderWidth: 1, borderColor: "#0ef640", color: "#0ef640", padding: 10, borderRadius: 10 },
  submitBtn: { position: "absolute", bottom: 20, left: 20, right: 20, backgroundColor: "#0ef640", padding: 15, borderRadius: 12, alignItems: "center" },
  submitText: { color: "#000", fontWeight: "bold", fontSize: 18 },
});
