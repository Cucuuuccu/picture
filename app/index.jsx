import React, { useState } from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity, SafeAreaView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store'; // 1. 引入新的儲存套件

export default function HomeScreen() {
  const [image, setImage] = useState(null);
  const router = useRouter();

  // 這是負責把照片存進手機硬碟的函數
  const saveToHistory = async (newUri) => {
    try {
      // 先讀取舊有的清單
      const result = await SecureStore.getItemAsync('my_gallery_data');
      let list = result ? JSON.parse(result) : [];
      
      // 把新照片加進去
      list.push(newUri);
      
      // 存回手機硬碟
      await SecureStore.setItemAsync('my_gallery_data', JSON.stringify(list));
      console.log("儲存成功！目前共有", list.length, "張照片");
    } catch (error) {
      console.log("儲存發生錯誤：", error);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('需要相簿權限！');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      const selectedUri = result.assets[0].uri;
      setImage(selectedUri);
      
      // 2. 在這裡呼叫儲存函數
      await saveToHistory(selectedUri);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>📸 相簿管家</Text>
      
      <View style={styles.imageContainer}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <Text style={{ color: '#888' }}>預覽區</Text>
        )}
      </View>

      <TouchableOpacity style={styles.button} onPress={pickImage}>
        <Text style={styles.buttonText}>新增照片</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.button, { marginTop: 15, backgroundColor: '#34C759' }]} 
        onPress={() => router.push('/gallery')}
      >
        <Text style={styles.buttonText}>查看歷史陳列</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 30 },
  imageContainer: {
    width: 300, height: 300, backgroundColor: '#fff',
    justifyContent: 'center', alignItems: 'center',
    borderRadius: 20, marginBottom: 40, elevation: 5,
  },
  image: { width: 300, height: 300, borderRadius: 20 },
  button: {
    backgroundColor: '#007AFF', paddingVertical: 15,
    paddingHorizontal: 40, borderRadius: 30, width: 250, alignItems: 'center',
  },
  buttonText: { color: 'white', fontSize: 18, fontWeight: '600' },
});