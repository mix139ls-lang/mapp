import { styles } from '@/app/styles';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Описание возможностей приложения — вынесено в данные,
// чтобы текст было легко читать и обновлять
const FEATURES = [
  {
    icon: '🎧',
    title: 'Аудиоэкскурсии для прогулок',
    lines: [
      'Откройте вкладку «Самостоятельные» и выберите маршрут — идти можно в своём темпе.',
      'На карте отмечены точки интереса: подойдите к точке, чтобы включить рассказ о ней.',
      'Плеер умеет ставить аудио на паузу, перемотать его и менять скорость прослушивания.',
    ],
  },
  {
    icon: '🧭',
    title: 'Маршруты и карта',
    lines: [
      'В каждой точке есть подробное описание и фото, а где нужно — аудиорассказ.',
      'Гид подскажет, что вы рядом с новой достопримечательностью, и напомнит о пропущенных местах.',
      'Список маршрутов обновляется простым жестом — потяните экран вниз.',
    ],
  },
  {
    icon: '👥',
    title: 'Туры с экскурсоводом',
    lines: [
      'Откройте вкладку «Групповые», чтобы увидеть туры, которые проводят наши гиды.',
      'Выберите удобную дату и время в календаре и запишитесь прямо в приложении.',
      'После записи вам придёт подтверждение, а детали уточнит менеджер.',
    ],
  },
];

export default function IndexScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Информация</Text>
        <Text style={styles.headerSubtitle}>
          Это карманный гид по городу: слушайте аудиоэкскурсии во время самостоятельной
          прогулки или записывайтесь на туры с нашими экскурсоводами.
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {FEATURES.map((feature) => (
          <View key={feature.title} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>{feature.icon}</Text>
              <Text style={styles.cardTitle}>{feature.title}</Text>
            </View>
            {feature.lines.map((line) => (
              <Text key={line} style={styles.cardText}>
                • {line}
              </Text>
            ))}
          </View>
        ))}

        <Text style={styles.footerText}>Хорошей прогулки! 🏛️✨</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
