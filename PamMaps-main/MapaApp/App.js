//Lista de imports
import React, { useRef, useState } from "react";
import { StyleSheet, View, Dimensions, TextInput, Keyboard, Platform, Text, Alert, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { GOOGLE_MAPS_API_KEY as CHAVE_API } from "@env";


export default function App() {
  // Referência para controlar o MapView 
  const mapRef = useRef(null);

  // Texto digitado no campo de busca
  const [query, setQuery] = useState("");

  // Posição do marcador exibido no mapa (inicializa no mcdonalds Paulinia)
  const [marker, setMarker] = useState({
    latitude: -22.771420,
    longitude: -47.146888,
  });

  // Indica se a busca está em andamento 
  const [loading, setLoading] = useState(false);

  // Executa a busca por endereço usando Google Geocoding e centraliza o mapa
  const searchLocation = async () => {
    // Fecha teclado e valida entrada
    Keyboard.dismiss();
    if (!query || !query.trim()) return;

    // Verifica se a chave da API foi definida
    if (!CHAVE_API) {
      Alert.alert('Erro', 'Chave da API do Google Maps não encontrada.');
      return;
    }

    try {
      setLoading(true);

      // Monta URL do Geocoding
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        query
      )}&key=${CHAVE_API}`;

      // Faz requisição e converte para JSON
      const resp = await fetch(url);
      const json = await resp.json();

      // Se houver resultados, atualiza marcador e anima a câmera do mapa
      if (json.status === "OK" && json.results && json.results.length > 0) {
        const location = json.results[0].geometry.location;

        setMarker({
          latitude: location.lat,
          longitude: location.lng,
          title: json.results[0].formatted_address,
          description: "Resultado da busca",
        });

        if (mapRef.current && mapRef.current.animateToRegion) {
          mapRef.current.animateToRegion(
            {
              latitude: location.lat,
              longitude: location.lng,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            },
            1000 
          );
        }

        Alert.alert('Sucesso', `Local encontrado: ${json.results[0].formatted_address}`);
      } else {
        // Trata casos sem resultado ou erro de API
        console.warn("Nenhum resultado encontrado para:", query, json.status);
        Alert.alert('Erro', `${json.error_message || 'Local não encontrado'}`);
      }
    } catch (error) {
      // Erros de rede / parsing
      console.error("Erro ao buscar localização:", error);
      Alert.alert('Erro', 'Erro ao buscar localização: ' + (error.message || error));
    } finally {
      setLoading(false);
    }
  };

  // Limpa o campo de busca
  const clearQuery = () => {
    setQuery("");
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Barra de busca (posicionada sobre o mapa) */}
          <View style={styles.searchContainer}>
            <TextInput
              placeholder="Buscar local"
              value={query}
              onChangeText={setQuery}
              style={styles.input}
              returnKeyType="search"
              onSubmitEditing={searchLocation}
              clearButtonMode="while-editing"
            />

            {/* Botões: Buscar e Limpar */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.searchButton, loading && styles.disabledButton]}
                onPress={searchLocation}
                disabled={loading}
                accessibilityLabel="Buscar local"
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.searchButtonText}>Buscar</Text>}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.clearButton}
                onPress={clearQuery}
                accessibilityLabel="Limpar busca"
              >
                <Text style={styles.clearButtonText}>✖ Limpar</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Mapa (prove visualização e marcador) */}
          <MapView
            provider={PROVIDER_GOOGLE}
            ref={mapRef}
            style={styles.map}
            initialRegion={{
              latitude: -22.771420,
              longitude: -47.146888,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            }}
            mapType={Platform.OS === "android" ? "standard" : "standard"}
          >
            <Marker
              coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
              title={marker.title}
              description={marker.description}
              pinColor="#FF5A5F"
            />
          </MapView>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
  },
  map: {
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
  },
  searchContainer: {
    position: "absolute",
    top: 50,
    left: 10,
    right: 10,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.98)",
    borderRadius: 8,
    padding: 6,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  input: {
    flex: 1,
    paddingHorizontal: 8,
    paddingVertical: Platform.OS === "ios" ? 10 : 6,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 6,
  },
  searchButton: {
    backgroundColor: "#2b7cff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 6,
  },
  searchButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  disabledButton: {
    opacity: 0.7,
  },
  clearButton: {
    backgroundColor: "#e0e0e0",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  clearButtonText: {
    color: "#333",
    fontWeight: "600",
  },
  buttonWrapper: {
    marginLeft: 6,
  },
  footer: {
    position: "absolute",
    bottom: 12,
    left: 12,
    right: 12,
    alignItems: "center",
  },
  footerText: {
    backgroundColor: "rgba(0,0,0,0.6)",
    color: "#fff",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
});