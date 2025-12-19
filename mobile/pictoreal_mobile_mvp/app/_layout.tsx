import { Stack } from 'expo-router';
import { useSync } from '../src/hooks/usesync';

export default function Layout() {
  useSync(); // 👈 starts sync globally

  return (
    <Stack>
      <Stack.Screen 
        name="index" 
        options={{ headerShown: false }} 
      />
    </Stack>
  );
}
