// app/_layout.js
import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="LoginScreen" options={{ title: "Login" }} />
      <Stack.Screen name="SignupScreen" options={{ title: "Cadastro" }} />
      <Stack.Screen name="EditProfileScreen" options={{ title: "Editar Perfil" }} />
    </Stack>
  );
}
