import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, StyleSheet, ActivityIndicator } from 'react-native';

export default function Home() {
  const [animes, setAnimes] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Consumir la API de Jikan para los mejores animes
  useEffect(() => {
    fetch('https://api.jikan.moe/v4/top/anime')
      .then((response) => response.json())
      .then((json) => {
        // La API de Jikan devuelve los datos dentro de un objeto llamado 'data'
        setAnimes(json.data);
        setCargando(false);
      })
      .catch((error) => {
        console.error(error);
        setCargando(false);
      });
  }, []);

  if (cargando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={{ marginTop: 10 }}>Cargando lista de Animes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.tituloPrincipal}>Top Animes Mundiales</Text>
      <FlatList
        data={animes}
        keyExtractor={(item) => item.mal_id.toString()} // ID único de MyAnimeList
        renderItem={({ item }) => (
          <View style={styles.tarjeta}>
            <Image 
              source={{ uri: item.images.jpg.image_url }} 
              style={styles.imagen} 
            />
            <View style={styles.infoContenedor}>
              <Text style={styles.ranking}>#{item.rank}</Text>
              <Text style={styles.tituloAnime} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={styles.detalles}>⭐ Puntaje: {item.score}</Text>
              <Text style={styles.detalles}>📺 Tipo: {item.type}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 10,
  },
  centro: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tituloPrincipal: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 15,
    color: '#333',
  },
  tarjeta: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, // Sombra en Android
  },
  imagen: {
    width: 80,
    height: 110,
    borderRadius: 6,
    resizeMode: 'cover',
  },
  infoContenedor: {
    flex: 1,
    paddingLeft: 15,
    justifyContent: 'center',
  },
  ranking: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 2,
  },
  tituloAnime: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
  },
  detalles: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 2,
  },
});