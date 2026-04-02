import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Image, TouchableOpacity, SafeAreaView, Dimensions, Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');
const imageSize = (width - 60) / 3;

export default function GalleryScreen() {
  const [photos, setPhotos] = useState([]);
  const router = useRouter();

  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    try {
      const result = await SecureStore.getItemAsync('my_gallery_data');
      if (result) {
        setPhotos(JSON.parse(result));
      }
    } catch (error) {
      console.error("讀取失敗：", error);
    }
  };

  // --- 新增：刪除所有照片的函數 ---
  const clearPhotos = async () => {
    Alert.alert(
      "確定要刪除嗎？",
      "這將會永久刪除所有已儲存的照片紀錄。",
      [
        { text: "取消", style: "cancel" },
        { 
          text: "確定刪除", 
          style: "destructive", 
          onPress: async () => {
            try {
              await SecureStore.deleteItemAsync('my_gallery_data'); // 從硬碟刪除
              setPhotos([]); // 清空畫面上的狀態
              alert("已成功清空所有照片！");
            } catch (e) {
              console.error("刪除失敗", e);
            }
          } 
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>歷史照片陳列</Text>
        <Text style={styles.subtitle}>共有 {photos.length} 張紀錄</Text>
      </View>
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {photos.length > 0 ? (
          <View style={styles.grid}>
            {photos.map((uri, index) => (
              <Image key={index} source={{ uri: uri }} style={styles.thumbnail} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>目前還沒有照片紀錄喔！</Text>
          </View>
        )}
      </ScrollView>

      {/* 按鈕區域 */}
      <View style={styles.footer}>
        {photos.length > 0 && (
          <TouchableOpacity style={styles.deleteButton} onPress={clearPhotos}>
            <Text style={styles.deleteButtonText}>清空所有照片</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>返回上傳頁面</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 26, fontWeight: 'bold', color: '#333' },
  subtitle: { fontSize: 14, color: '#888', marginTop: 5 },
  scrollContent: { padding: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  thumbnail: { width: imageSize, height: imageSize, borderRadius: 8, backgroundColor: '#eee' },
  emptyContainer: { marginTop: 100, alignItems: 'center' },
  emptyText: { color: '#aaa', fontSize: 16 },
  footer: { padding: 20 },
  deleteButton: {
    backgroundColor: '#FF3B30', // 紅色警告色
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  deleteButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  backButton: {
    backgroundColor: '#666',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});