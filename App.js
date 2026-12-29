import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

const API_URL = 'https://YOUR-NGROK-LINK.ngrok-free.app/swap';

export default function App() {
  const [sourceImg, setSourceImg] = useState(null);
  const [targetVid, setTargetVid] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!res.canceled) setSourceImg(res.assets[0].uri);
  };

  const pickVideo = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Videos });
    if (!res.canceled) setTargetVid(res.assets[0].uri);
  };

  const handleSwap = async () => {
    if (!sourceImg || !targetVid) {
      Alert.alert('Error', 'Pehle photo aur video dono select karein!');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('source_image', { uri: sourceImg, name: 'face.jpg', type: 'image/jpeg' });
      formData.append('target_video', { uri: targetVid, name: 'video.mp4', type: 'video/mp4' });

      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64data = reader.result.split(',')[1];
        const fileUri = FileSystem.documentDirectory + `faceswap_${Date.now()}.mp4`;
        await FileSystem.writeAsStringAsync(fileUri, base64data, { encoding: FileSystem.EncodingType.Base64 });

        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status === 'granted') {
          await MediaLibrary.saveToLibraryAsync(fileUri);
          Alert.alert('Mubarak Ho!', 'Face Swap video aapki gallery mein save ho gayi hai!');
        }
      };
      reader.readAsDataURL(blob);
    } catch (e) {
      Alert.alert('Error', 'Server connect nahi hua: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Face Swap</Text>

      <TouchableOpacity style={styles.btn} onPress={pickImage}>
        <Text style={styles.btnText}>{sourceImg ? '✅ Face Photo Selected' : '1. Face Photo Chunein'}</Text>
      </TouchableOpacity>
      {sourceImg && <Image source={{ uri: sourceImg }} style={styles.preview} />}

      <TouchableOpacity style={styles.btn} onPress={pickVideo}>
        <Text style={styles.btnText}>{targetVid ? '✅ Target Video Selected' : '2. Video Chunein'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.btn, styles.swapBtn]} onPress={handleSwap} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>3. Face Swap Shuru Karein</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 30 },
  btn: { backgroundColor: '#1e293b', padding: 16, borderRadius: 12, width: '100%', alignItems: 'center', marginVertical: 10 },
  swapBtn: { backgroundColor: '#2563eb', marginTop: 20 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  preview: { width: 100, height: 100, borderRadius: 50, marginVertical: 10 },
});
