// MainScreenBase.js
import React, { useState, useRef, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  StyleSheet,
  StatusBar,
  Animated,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { FontAwesome } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useFonts, DancingScript_700Bold } from "@expo-google-fonts/dancing-script";

const { width, height } = Dimensions.get("window");
const STAR_COUNT = 30;

const JOB_LIST = [
  "Software Engineer","Frontend Developer","Backend Developer","Full Stack Developer",
  "Data Scientist","Machine Learning Engineer","AI Researcher","Cybersecurity Analyst",
  "Cloud Solutions Architect","DevOps Engineer","UI/UX Designer","Graphic Designer",
  "Game Designer","Animator","Video Editor","Project Manager","Product Manager",
  "Business Analyst","Marketing Manager","Sales Executive","Nurse","Doctor","Pharmacist",
  "Physiotherapist","Lab Technician","Blockchain Developer","Robotics Engineer",
  "Content Writer","Social Media Manager","Renewable Energy Engineer",
];

// Star component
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

  return <Animated.View style={{ position: "absolute", top, left, width: size, height: size, borderRadius: size / 2, backgroundColor: "#fff", opacity: anim }} />;
};

export default function MainScreenBase({ role }) {
  const navigation = useNavigation(); // ✅ Hook for navigation
  const [query, setQuery] = useState("");
  const [result, setResult] = useState("");
  const [displayedResult, setDisplayedResult] = useState([]);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [generationDone, setGenerationDone] = useState(false);
  const [fontsLoaded] = useFonts({ DancingScript_700Bold });

  const apiKey = "YOUR_API_KEY_HERE"; // replace with OpenAI API key
  const abortController = useRef(null);
  const typingInterval = useRef(null);
  const logoAnim = useRef(new Animated.Value(1)).current;

  const stars = useRef(Array.from({ length: STAR_COUNT }).map((_, i) => ({
    top: Math.random() * height * 0.8,
    left: Math.random() * width,
    size: Math.random() * 3 + 1,
    key: i,
  }))).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(logoAnim, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
        Animated.timing(logoAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  if (!fontsLoaded) return null;

  const handleInput = text => {
    setQuery(text);
    setSuggestions(text.length > 0 ? JOB_LIST.filter(j => j.toLowerCase().includes(text.toLowerCase())) : []);
  };

  const handleSearch = async (selectedJob) => {
    const jobToQuery = selectedJob || query;
    if (!jobToQuery.trim()) return alert("Please enter a job title!");
    if (!apiKey) return alert("API key missing!");

    setLoading(true); setResult(""); setDisplayedResult([]); setSuggestions([]); setGenerationDone(false);
    if (abortController.current) abortController.current.abort();
    abortController.current = new AbortController();
    if (typingInterval.current) clearInterval(typingInterval.current);

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            { role: "system", content: "You are an assistant that lists key skills for a given job. Use **bold** for important skills." },
            { role: "user", content: `What skills are required to become a ${jobToQuery}? Highlight important skills using **bold**.` }
          ],
          max_tokens: 300
        }),
        signal: abortController.current.signal
      });

      if (!response.ok) throw new Error(`API Error: ${response.status}`);
      const data = await response.json();
      const fullText = data?.choices?.[0]?.message?.content?.trim() || "No content returned.";
      setResult(fullText);

      let index = 0;
      typingInterval.current = setInterval(() => {
        const char = fullText[index];
        if (char) setDisplayedResult(prev => [...prev, char]);
        index++;
        if (index >= fullText.length) { clearInterval(typingInterval.current); setGenerationDone(true); }
      }, 20);

    } catch (error) {
      if (error.name === "AbortError") setResult("Generation stopped.");
      else { console.error(error); setResult("Network error. Check console."); }
      setDisplayedResult([]); setGenerationDone(true);
    } finally { setLoading(false); }
  };

  const handleStop = () => {
    if (abortController.current) abortController.current.abort();
    if (typingInterval.current) clearInterval(typingInterval.current);
    setLoading(false); setGenerationDone(true);
  };

  const handleClear = () => { setQuery(""); setResult(""); setDisplayedResult([]); setSuggestions([]); setGenerationDone(false); };

  const handleLogout = () => { // ✅ Added logout button
    navigation.replace("Login");
  };

  const renderMarkdownText = text => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) return <Text key={i} style={{ fontWeight: "700" }}>{part.slice(2, -2)}</Text>;
      return <Text key={i}>{part}</Text>;
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={["#2371b5ff", "#e5ebf4ff", "#006787"]} style={styles.container}>
        {stars.map(s => <Star key={s.key} {...s} />)}

        <ScrollView style={styles.scrollContainer} contentContainerStyle={{ flexGrow: 1 }}>
          <View style={styles.header}>
            <Animated.Text style={[styles.logo, { transform: [{ scale: logoAnim }] }]}>SKILLSYNCAI</Animated.Text>
            <Text style={styles.roleText}>{role === "jobSeeker" ? "Welcome, Job Seeker!" : "Welcome, Professional!"}</Text>
          </View>

          <View style={styles.main}>
            <View style={styles.animatedWrapper}>
              <TextInput
                style={styles.searchBar}
                placeholder="Type your query"
                placeholderTextColor="#eceaefff"
                value={query}
                onChangeText={handleInput}
              />
              <TouchableOpacity onPress={() => handleSearch()}>
                <FontAwesome name="search" size={24} color="#fff" style={styles.searchIcon} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleStop} style={styles.stopButton}><View /></TouchableOpacity>
            </View>

            {suggestions.length > 0 && <View style={styles.suggestionsWrapper}>
              {suggestions.map((item, i) => <TouchableOpacity key={i} onPress={() => handleSearch(item)}><Text style={styles.suggestionItem}>{item}</Text></TouchableOpacity>)}
            </View>}

            {loading ? <ActivityIndicator size="large" color="#fff" style={{ marginTop: 20 }} /> :
              displayedResult.length > 0 ? <View>
                <Text style={styles.result}>{renderMarkdownText(displayedResult.join(""))}</Text>
                {generationDone && <TouchableOpacity onPress={handleClear} style={styles.clearButton}><Text style={styles.clearButtonText}>Clear</Text></TouchableOpacity>}
              </View> :
              <View style={{ alignItems: "center", marginTop: 15 }}><Text style={styles.hint}>Aim for the stars ✨</Text></View>
            }

            <TouchableOpacity onPress={handleLogout} style={{ marginTop: 20, alignItems: "center" }}>
              <Text style={{ color: "#f00", fontWeight: "bold", fontSize: 18 }}>Logout</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "blue" },
  container: { flex: 1 },
  scrollContainer: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  header: { marginBottom: 20, alignItems: "center", marginTop: 0 },
  logo: { fontSize: 45, fontFamily: "Arial Rounded MT Bold", letterSpacing: 2, textShadowColor: "#000", textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 20, color: "white" },
  roleText: { marginTop: 10, fontSize: 20, color: "#fff", fontWeight: "600" },
  main: { flex: 1, justifyContent: "flex-start" },
  animatedWrapper: { width: "100%", height: 50, borderWidth: 2, borderRadius: 15, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 15, marginBottom: 10, flexDirection: "row", alignItems: "center", paddingHorizontal: 10, borderColor: "#dfdde0ff", position: "relative" },
  searchBar: { flex: 1, borderRadius: 15, paddingHorizontal: 10, color: "#fff", fontSize: 16, fontWeight: "700" },
  searchIcon: { marginLeft: 10 },
  stopButton: { width: 20, height: 20, backgroundColor: "#fff", borderRadius: 3, marginLeft: 10 },
  suggestionsWrapper: { marginTop: 5, marginBottom: 10 },
  suggestionItem: { backgroundColor: "#041e4aff", color: "#fff", paddingVertical: 8, paddingHorizontal: 12, marginVertical: 2, borderRadius: 8, fontSize: 16, borderColor: "white", borderWidth: 1 },
  result: { marginTop: 10, fontSize: 18, color: "#fff", lineHeight: 35, fontFamily: "sans-serif" },
  hint: { marginTop: 25, fontSize: 15, color: "#f5f3f9ff", fontWeight: "700" },
  clearButton: { marginTop: 15, backgroundColor: "#ffffff09", paddingVertical: 10, borderRadius: 12, alignItems: "center", shadowColor: "#fff", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 5, borderColor: "black", borderWidth: 2 },
  clearButtonText: { color: "#fff", fontWeight: "500", fontSize: 18 },
});
