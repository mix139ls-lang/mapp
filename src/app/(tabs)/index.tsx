import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },

  // Стили загрузки и ошибки
  loadingText: { marginTop: 12, fontSize: 16, color: '#666' },
  errorText: { fontSize: 16, color: '#ff3b30', textAlign: 'center', marginBottom: 16 },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8
  },
  retryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  // Шапка
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0'
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  headerSubtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#555',
    textAlign: 'left',
  },

  // Прокручиваемый контент и карточки
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardIcon: { fontSize: 22, marginRight: 10 },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1c1c1e',
    flex: 1,
  },
  cardText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#444',
    marginBottom: 8,
  },
  footerText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#8e8e93',
    textAlign: 'center',
    marginTop: 4,
  },
});
