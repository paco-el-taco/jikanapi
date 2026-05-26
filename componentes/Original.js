import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { auth, db } from '../firebase/firebaseConfig';

// Lista de animes populares para el juego (en mayúsculas y sin espacios complejos)
const ANIMES_PALABRAS = ['NARUTO', 'ONE PIECE', 'BLEACH', 'EVANGELION', 'CONAN', 'INUYASHA', 'TITAN', 'POKEMON'];

export default function Original() {
  const [palabraSecreta, setPalabraSecreta] = useState('');
  const [letrasAdivinadas, setLetrasAdivinadas] = useState([]);
  const [intentosRestantes, setIntentosRestantes] = useState(6);
  const [letraInput, setLetraInput] = useState('');
  const [cargando, setCargando] = useState(false);

  const user = auth.currentUser;

  // Iniciar un nuevo juego
  const iniciarJuego = () => {
    const indiceAleatorio = Math.floor(Math.random() * ANIMES_PALABRAS.length);
    setPalabraSecreta(ANIMES_PALABRAS[indiceAleatorio]);
    setLetrasAdivinadas([' ']); // El espacio en blanco se adivina por defecto si tiene
    setIntentosRestantes(6);
    setLetraInput('');
  };

  useEffect(() => {
    iniciarJuego();
  }, []);

  // Registrar el resultado en Firestore
  const registrarResultado = async (resultado) => {
    if (!user) return;
    setCargando(true);

    try {
      const docRef = doc(db, 'usuarios', user.uid);
      
      if (resultado === 'GANADO') {
        await updateDoc(docRef, { ganados: increment(1) });
        Alert.alert('🎉 ¡Ganaste!', `¡Excelente! Adivinaste el anime: ${palabraSecreta}`);
      } else {
        await updateDoc(docRef, { perdidos: increment(1) });
        Alert.alert('😢 ¡Perdiste!', `Se acabaron los intentos. El anime era: ${palabraSecreta}`);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el puntaje: ' + error.message);
    } finally {
      setCargando(false);
      iniciarJuego(); // Reinicia el juego automáticamente
    }
  };

  // Procesar la letra ingresada por el usuario
  const manejarIntento = () => {
    const letra = letraInput.toUpperCase().trim();

    if (!letra || letra.length !== 1) {
      Alert.alert('Atención', 'Por favor, ingresa una sola letra.');
      return;
    }

    if (letrasAdivinadas.includes(letra)) {
      Alert.alert('Atención', 'Ya habías intentado con esa letra.');
      setLetraInput('');
      return;
    }

    const nuevasLetras = [...letrasAdivinadas, letra];
    setLetrasAdivinadas(nuevasLetras);
    setLetraInput('');

    // Verificar si la letra está en la palabra
    if (!palabraSecreta.includes(letra)) {
      const nuevosIntentos = intentosRestantes - 1;
      setIntentosRestantes(nuevosIntentos);
      
      if (nuevosIntentos === 0) {
        registrarResultado('PERDIDO');
        return;
      }
    }

    // Verificar si ya adivinó toda la palabra
    const gano = palabraSecreta.split('').every((char) => nuevasLetras.includes(char));
    if (gano) {
      registrarResultado('GANADO');
    }
  };

  // Mostrar la palabra con guiones bajos para las letras ocultas
  const mostrarPalabraOculta = palabraSecreta
    .split('')
    .map((char) => (letrasAdivinadas.includes(char) ? char : '_'))
    .join(' ');

  if (cargando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#e74c3c" />
        <Text style={{ marginTop: 10 }}>Guardando resultado en la base de datos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Adivina el Anime</Text>
      <Text style={styles.intentos}>❤️ Intentos restantes: {intentosRestantes}</Text>
      
      <Text style={styles.palabraOculta}>{mostrarPalabraOculta}</Text>

      <View style={styles.filaInput}>
        <TextInput
          style={styles.input}
          maxLength={1}
          value={letraInput}
          onChangeText={setLetraInput}
          placeholder="Ej: A"
          autoCapitalize="characters"
        />
        <Button title="Intentar" onPress={manejarIntento} color="#3498db" />
      </View>

      <View style={{ marginTop: 30 }}>
        <Button title="Saltar / Reiniciar" onPress={iniciarJuego} color="#95a5a6" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  centro: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#2c3e50',
  },
  intentos: {
    fontSize: 18,
    marginBottom: 30,
    color: '#e74c3c',
    fontWeight: 'bold',
  },
  palabraOculta: {
    fontSize: 32,
    letterSpacing: 4,
    fontWeight: 'bold',
    marginBottom: 40,
    color: '#2c3e50',
  },
  filaInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    width: 60,
    textAlign: 'center',
    borderRadius: 8,
    fontSize: 18,
  },
});