import { StyleSheet } from 'react-native';

/**
 * Все стили приложения, собранные в одном месте.
 * Сгруппированы по экранам и компонентам — используйте импортом:
 *   import { styles } from '@/app/styles';
 */
export const styles = StyleSheet.create({
  // ─── Общие / состояние загрузки и ошибок ────────────────────────────────
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  loadingText: { marginTop: 12, fontSize: 16, color: '#666' },
  errorText: { fontSize: 16, color: '#ff3b30', textAlign: 'center', marginBottom: 16 },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  // ─── Шапка списков (Самостоятельные / Групповые / Информация) ───────────
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  headerSubtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: '#555',
    textAlign: 'left',
  },

  // ─── Экран «Информация» (карточки возможностей) ─────────────────────────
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

  // ─── Карта маршрута (list/map/[id]) ─────────────────────────────────────
  map: { flex: 1 },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 5,
    zIndex: 100,
  },
  backButtonText: { fontSize: 16, fontWeight: '600', color: '#007AFF' },
  startButton: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: '#34C759',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 100,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  locationPanel: {
    position: 'absolute',
    top: 110,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 12,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    elevation: 3,
    zIndex: 90,
  },
  locationText: { fontSize: 14, fontWeight: '600', color: '#333', textAlign: 'center' },
  visitedText: { fontSize: 12, color: '#34C759', textAlign: 'center', marginTop: 4, fontWeight: '600' },

  // ─── Детали точки маршрута (list/detail/[id]) ───────────────────────────
  root: { flex: 1, backgroundColor: '#fff' },
  closeButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 18, // Половина ширины для идеального круга
  },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 15, color: '#333' },
  image: { width: '100%', height: 200, borderRadius: 12, marginBottom: 15 },
  text: { fontSize: 16, lineHeight: 24, color: '#555' },
  listenBtn: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  listenBtnActive: { backgroundColor: '#FF3B30' },
  listenText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  hint: { marginTop: 10, fontSize: 12, color: '#888', textAlign: 'center' },

  // ─── Карта тура (tours/t_map/[id]) ──────────────────────────────────────
  mapContainer: {
    width: '100%',
    height: 350, // Фиксированная высота (~половина экрана мобильного)
    borderRadius: 16,
    overflow: 'hidden', // Обрезает углы WebView по радиусу
    marginBottom: 20,
    backgroundColor: '#e0e0e0', // Цвет фона во время загрузки
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  webview: { flex: 1 },
  mapLoading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  mapLoadingText: { marginTop: 8, fontSize: 14, color: '#666' },
  noMapContainer: {
    width: '100%',
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 16,
    marginBottom: 20,
  },
  noMapText: { marginTop: 8, fontSize: 14, color: '#888' },
  backButtonGlobal: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 5,
  },

  // ─── Компонент RoutesList ───────────────────────────────────────────────
  list: { padding: 16 },

  // ─── Компоненты DetailedItem / TourItem (карточки в списках) ────────────
  routeName: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  routeDesc: { fontSize: 14, color: '#666', marginBottom: 8 },
  pointsCount: { fontSize: 12, color: '#007AFF', fontWeight: '600' },

  // ─── Компонент SimpleItem ───────────────────────────────────────────────
  simpleCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  simpleRouteName: { fontSize: 16, color: '#333' },

  // ─── Компонент ToursList ────────────────────────────────────────────────
  imagePlaceholder: {
    height: 180,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageText: { fontSize: 16, color: '#666' },
  tourInfo: { padding: 16 },
  tourName: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  tourDesc: { fontSize: 14, color: '#666', marginBottom: 12, lineHeight: 20 },
  tourDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  duration: { fontSize: 14, color: '#007AFF', fontWeight: '600' },
  price: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  rating: { fontSize: 14, color: '#ff9500', fontWeight: '600' },

  // ─── Компонент BookButton ───────────────────────────────────────────────
  button: {
    flexDirection: 'row',
    backgroundColor: '#34C759',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: { marginRight: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  // ─── Компонент ProximityToast ───────────────────────────────────────────
  toastContainer: {
    position: 'absolute',
    top: 60, // Отступ сверху, чтобы не перекрывать статус-бар
    left: 20,
    right: 20,
    flexDirection: 'row',
    backgroundColor: 'rgba(30, 30, 30, 0.9)', // Темный полупрозрачный фон
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 9999, // Поверх всего, включая WebView
  },
  toastIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  toastIcon: { fontSize: 24 },
  toastTextContainer: { flex: 1, justifyContent: 'center' },
  toastTitle: {
    color: '#34C759', // Зеленый цвет для привлечения внимания
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  toastMessage: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },

  // ─── Компонент PlayerBar ────────────────────────────────────────────────
  playerWrap: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  playerTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  playerBadge: { fontSize: 11, color: '#007AFF', fontWeight: '700' },
  playerTitle: { flex: 1, fontSize: 13, color: '#333' },
  playerBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerBtnStop: { backgroundColor: '#8e8e93' },
  playerBtnText: { color: '#fff', fontSize: 15 },
  playerRow: { flexDirection: 'row', alignItems: 'center' },
  playerSlider: { flex: 1, height: 32, marginHorizontal: 6 },
  playerTime: { fontSize: 11, color: '#666', minWidth: 46, textAlign: 'center' },

  // ─── Компонент BookingModal ─────────────────────────────────────────────
// (container/header/title переименованы в modal*, т.к. общие имена уже заняты экранами)
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#333' },
  closeIcon: { fontSize: 24, color: '#888', padding: 8 },
  modalTourName: { fontSize: 14, color: '#666', marginBottom: 16 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  calendarWrapper: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    overflow: 'hidden',
  },
  selectedDateText: {
    fontSize: 13,
    color: '#007AFF',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },
  modalHint: {
    padding: 16,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalHintText: { fontSize: 14, color: '#888' },
  noSlots: {
    padding: 16,
    backgroundColor: '#fff3cd',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  noSlotsText: { fontSize: 14, color: '#856404' },
  timeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    backgroundColor: '#fafafa',
  },
  timeOptionActive: {
    borderColor: '#007AFF',
    backgroundColor: '#e7f1ff',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  radioOuterActive: { borderColor: '#007AFF' },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#007AFF',
  },
  timeText: { fontSize: 15, color: '#333', fontWeight: '500' },
  timeTextActive: { color: '#007AFF', fontWeight: '600' },
  submitButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: { backgroundColor: '#aaa' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
