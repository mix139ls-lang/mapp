import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../styles";

// 1. Определяем тип пропсов ОТДЕЛЬНО
type HeaderCustomProps = {
  title: string;
  subTitle?: string;
  showBackButton?: boolean;
};

// 2. Правильная деструктуризация с типом
export default function HeaderCustom({ title, subTitle, showBackButton = false }: HeaderCustomProps) {
  // 3. Скобка сразу после return (без переноса строки)
  return (
    <View style={styles.header}>
      {showBackButton && (
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={styles.backButton} // 4. Лучше использовать отдельный стиль
        >
          {/* 5. Правильное имя иконки */}
          <Ionicons name="arrow-back-outline" size={24} color="#0C4A6E" />
        </TouchableOpacity>
      )}
      <Text style={styles.title}>
        {title}
        {subTitle ? <Text style={[styles.title, styles.headerSubtitle]}>{'\n\n'}{subTitle}</Text> : null}

      </Text>
    </View>
  );
}