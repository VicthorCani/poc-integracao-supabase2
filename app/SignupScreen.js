// app/SignupScreen.js
import { useState } from "react";
import { Alert, Button, StyleSheet, TextInput, View } from "react-native";
import { supabase } from "../lib/supabase";
import { useRouter } from "expo-router";

export default function SignupScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  //Envia email e senha para o Supabase.
//Se der erro → mostra um alerta.
//Se der certo → mostra mensagem de sucesso e pede para verificar o email.
//Depois redireciona para a tela de Login.

  const handleSignup = async () => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) return Alert.alert("Erro", error.message);
    Alert.alert("Parabéns", "Conta criada! Verifique seu email.");
    router.push("/LoginScreen");
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        placeholder="Senha"
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        secureTextEntry
      />
      <Button title="Cadastrar" onPress={handleSignup} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 10, marginBottom: 10, borderRadius: 5 },
});
