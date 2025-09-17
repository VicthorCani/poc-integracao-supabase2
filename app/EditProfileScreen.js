import * as ImagePicker from "expo-image-picker"; // Biblioteca para selecionar imagens da galeria
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
} from "react-native";
import { supabase } from "../lib/supabase"; // Conexão com Supabase
import { useRouter } from "expo-router"; // Navegação entre telas
import { Ionicons } from "@expo/vector-icons"; // Ícones do Ionicons

export default function EditProfileScreen() {
  const router = useRouter();
  const [userId, setUserId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(null);

  useEffect(() => {
    // Função para carregar os dados do usuário assim que a tela abre
    const loadUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser(); // Pega usuário logado
      if (error) return Alert.alert("Erro", error.message);
      if (user) {
        setUserId(user.id); // Guarda o ID do usuário
        fetchProfile(user.id); // Busca dados do perfil no Supabase
      }
    };
    loadUser();
  }, []);

  const fetchProfile = async (id) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .single(); // Pega apenas um registro do perfil

    if (error && error.code !== "PGRST116")
      return Alert.alert("Erro", error.message);

    if (data) {
      setName(data.name || "");
      setDescription(data.description || "");
      setAvatarUrl(data.avatar_url || null); // Preenche os campos com dados existentes
    }
  };

  const pickImage = async () => {
    // Solicita permissão para acessar a galeria
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão negada", "É necessário permitir acesso à galeria.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, // Apenas imagens
      allowsEditing: true, // Permite cortar/redimensionar
      aspect: [1, 1], // Mantém proporção quadrada
      quality: 1, // Qualidade máxima
    });

    // Se o usuário selecionou uma imagem, envia para o Supabase
    if (!result.canceled && result.assets && result.assets.length > 0) {
      uploadImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri) => {
    try {
      const response = await fetch(uri); // Pega o arquivo local
      const blob = await response.blob(); // Converte em blob para upload
      const fileName = `${userId}-${Date.now()}.png`; // Nome único para evitar sobrescrever arquivos

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, blob, { upsert: true }); // Faz upload no bucket 'avatars'

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("avatars").getPublicUrl(fileName); 
      // Pega a URL pública do arquivo enviado

      setAvatarUrl(data.publicUrl); // Atualiza a imagem no estado
    } catch (error) {
      Alert.alert("Erro", error.message);
    }
  };

  const handleSave = async () => {
    // Atualiza ou cria perfil no Supabase
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      name,
      description,
      avatar_url: avatarUrl,
    });
    if (error) Alert.alert("Erro", error.message);
    else Alert.alert("Sucesso", "Perfil atualizado!");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut(); // Faz logout
    router.push("/LoginScreen"); // Redireciona para a tela de login
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatarContainer}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <Ionicons name="person-circle-outline" size={100} color="#aaa" />
        )}

        <TouchableOpacity style={styles.iconWrapper} onPress={pickImage}>
          <Ionicons name="camera" size={28} color="white" />
        </TouchableOpacity>
      </View>

      <TextInput
        placeholder="Nome"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <TextInput
        placeholder="Descrição"
        value={description}
        onChangeText={setDescription}
        style={styles.input}
      />
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Ionicons name="save-outline" size={22} color="white" />
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="exit-outline" size={22} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, alignItems: "center" },

  avatarContainer: {
    position: "relative",
    marginBottom: 20,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  iconWrapper: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#6200ee",
    borderRadius: 20,
    padding: 6,
  },

  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginVertical: 10,
    borderRadius: 5,
  },

  saveBtn: {
    marginTop: 10,
    backgroundColor: "green",
    padding: 12,
    borderRadius: 10,
  },

  logoutBtn: {
    marginTop: 10,
    backgroundColor: "red",
    padding: 12,
    borderRadius: 10,
  },
});
