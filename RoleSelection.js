import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from "react-native";

export default function RoleSelection({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Text style={styles.title}>Welcome to SkillSyncAI</Text>
      <Text style={styles.subtitle}>Are you looking for a job or are you a professional?</Text>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#000000ff" , borderColor : "red",borderWidth:2}]}
        onPress={() => navigation.navigate("MainJobSeeker", { role: "jobSeeker" })}
      >
        <Text style={[styles.buttonText ,{color:"red"} ]}>Looking for a Job</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#0000000f",borderColor : "green",borderWidth:2}]}
        onPress={() => navigation.navigate("MainProfessional", { role: "professional" })}
      >
        <Text style={[styles.buttonText,{color:"green",}]}>I am a Professional</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#111", justifyContent: "center", alignItems: "center", paddingHorizontal: 20 },
  title: { fontSize: 48, fontWeight: "bold", color: "#fff", marginBottom: 20, textAlign: "center" },
  subtitle: { fontSize: 18, color: "#ccc", marginBottom: 40, textAlign: "center" },
  button: { width: "80%", paddingVertical: 15, borderRadius: 12, alignItems: "center", marginVertical: 10},
  buttonText: {  fontSize: 18, fontWeight: "700" },
});
