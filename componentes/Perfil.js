import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase/firebaseConfig';

export default function Perfil() {
  const [cargando, setCargando] = useState(true);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [fecha, setFecha] = useState('');
  const [telefono, setTelefono] = useState('');
  const [ganados, setGanados] = useState(0);
  const [perdidos, setPerdidos] = useState(0);

  const user = auth.currentUser;

  // Cargar los datos del usuario desde Firestore
  useEffect(() => {
    const obtenerDatos = async () => {
      if (user) {
        try {
          const docRef = doc(db, 'usuarios', user.uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const datos = docSnap.data();
            setNombre(datos.nombre || '');
            setCorreo(datos.correo || '');
            setFecha(datos.fecha || '');
            setTelefono(datos.telefono || '');
            setGanados(datos.ganados || 0);
            setPerdidos(datos.perdidos || 0);
          } else {
            Alert.alert('Error', 'No se encontraron datos del usuario.');
          }
        } catch (error) {
          Alert.alert('Error', 'No se pudieron cargar los datos: ' + error.message);
        } finally {
          setCargando(false);
        }
      }
    };

    obtenerDatos();
  }, [user]);

  // Función para actualizar los datos en Firestore
  const actualizarDatos = async () => {
    if (user) {
      try {
        const docRef = doc(db, 'usuarios', user.uid);
        await updateDoc(docRef, {
          nombre,
          fecha,
          telefono,
        });
        Alert.alert('Éxito', 'Datos actualizados correctamente');
      } catch (error) {
        Alert.alert('Error', 'No se pudieron actualizar los datos: ' + error.message);
      }
    }
  };

  // Función para cerrar sesión
  const handleCerrarSesion = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      Alert.alert('Error', 'No se pudo cerrar sesión: ' + error.message);
    }
  };

  if (cargando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={{ marginTop: 10 }}>Cargando perfil...</Text>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Mi Perfil</Text>

      {/* Estadísticas de Juego (Solo lectura) */}
      <View style={styles.contenedorEstadisticas}>
        <Text style={styles.textoEstadistica}>🏆 Partidas Ganadas: {ganados}</Text>
        <Text style={styles.textoEstadistica}>❌ Partidas Perdidas: {perdidos}</Text>
      </View>

      <Text style={styles.label}>Nombre completo:</Text>
      <TextInput style={styles.input} value={nombre} onChangeText={setNombre} />

      <Text style={styles.label}>Correo electrónico (No editable):</Text>
      <TextInput style={[styles.input, styles.inputDeshabilitado]} value={correo} editable={false} />

      <Text style={styles.label}>Fecha de nacimiento:</Text>
      <TextInput style={styles.input} value={fecha} onChangeText={setFecha} />

      <Text style={styles.label}>Teléfono:</Text>
      <TextInput style={styles.input} value={telefono} onChangeText={setTelefono} keyboardType="phone-pad" />

      <Button title="Guardar cambios" onPress={actualizarDatos} color="#27ae60" />
      
      <View style={{ marginTop: 15 }}>
        <Button title="Cerrar Sesión" onPress={handleCerrarSesion} color="#c0392b" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  centro: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  contenedorEstadisticas: {
    backgroundColor: '#f1f2f6',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  textoEstadistica: {
    fontSize: 16,
    fontWeight: 'bold',
    marginVertical: 2,
    color: '#2f3542',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
    color: '#57606f',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 15,
    borderRadius: 8,
    fontSize: 16,
  },
  inputDeshabilitado: {
    backgroundColor: '#e9ecef',
    color: '#6c757d',
  },
});