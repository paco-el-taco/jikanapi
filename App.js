import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { onAuthStateChanged } from 'firebase/auth'; // Importación directa de Firebase
import { auth } from './firebase/firebaseConfig'; // Tu archivo de configuración

// Importamos los componentes
import Login from './componentes/Login';
import Registro from './componentes/Registro';
import Home from './componentes/Home';
import Original from './componentes/Original';
import Perfil from './componentes/Perfil';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Navegación interna (Tabs)
function MenuInterno() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Home" component={Home} options={{ title: 'Inicio' }} />
      <Tab.Screen name="Original" component={Original} options={{ title: 'Juego' }} />
      <Tab.Screen name="Perfil" component={Perfil} options={{ title: 'Mi Perfil' }} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [inicializando, setInicializando] = useState(true);

  // Escuchar el estado de la autenticación
  useEffect(() => {
    // Le pasamos el objeto 'auth' que exportamos de tu config a la función de Firebase
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUsuario(user);
      if (inicializando) setInicializando(false);
    });
    
    return unsubscribe;
  }, []);

  // Mientras Firebase verifica si hay sesión activa, no renderizamos nada pesado
  if (inicializando) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {usuario ? (
          <Stack.Screen 
            name="MenuPrincipal" 
            component={MenuInterno} 
            options={{ headerShown: false }} 
          />
        ) : (
          <>
            <Stack.Screen name="Login" component={Login} options={{ title: 'Iniciar Sesión' }} />
            <Stack.Screen name="Registro" component={Registro} options={{ title: 'Registrarse' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}