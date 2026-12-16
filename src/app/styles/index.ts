import { StyleSheet } from 'react-native';


/**
 * Все стили приложения в единой бледно-голубой гамме.
 * 
 * ЦВЕТОВАЯ ПАЛИТРА:
 * - Основной фон: #F0F9FF (Очень бледный, свежий голубой, "Sky 50")
 * - Фон карточек: #FFFFFF (Чистый белый для контраста и глубины)
 * - Акцент/Кнопки: #0284C7 (Насыщенный небесно-голубой, "Sky 600")
 * - Заголовки: #0C4A6E (Глубокий темно-синий для отличной читаемости)
 * - Основной текст: #334155 (Темный серо-синий, мягче черного)
 * - Вторичный текст: #64748B (Приглушенный серо-синий)
 * - Границы/Разделители: #E0F2FE (Светло-голубой, "Sky 100")
 */
export const styles = StyleSheet.create({
  // ─── Общие / состояние загрузки и ошибок ────────────────────────────────
  background: { 
    flex: 1, 
    backgroundColor: '#F0F9FF' // Бледно-голубой фон
  },
  container: { 
    flex: 1, 
    backgroundColor: '#fff' // Бледно-голубой фон
  },
  containerWhite: { 
    flex: 1, 
    backgroundColor: '#fff' // Бледно-голубой фон
  },
  tabBar: {
    backgroundColor: '#F0F9FF',
    borderTopWidth: 1,
    borderTopColor: '#E0F2FE',
    paddingTop: 8,
    paddingBottom: 8, // Базовый отступ (будет динамически дополнен под Home Indicator)
    shadowColor: '#0C4A6E',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 10, // Тень для Android
  },
  centered: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20 
  },
  centerContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#F0F9FF' 
  },
  loadingText: { 
    marginTop: 12, 
    fontSize: 16, 
    color: '#64748B' 
  },
  errorText: { 
    fontSize: 16, 
    color: '#EF4444', // Семантический красный для ошибок (оставляем для ясности)
    textAlign: 'center', 
    marginBottom: 16 
  },
  // ЕДИНЫЙ СТИЛЬ КНОПКИ
  retryButton: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButtonText: { 
    color: '#FFFFFF', 
    fontSize: 16, 
    fontWeight: '600' 
  },

  // ─── Шапка списков ──────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start', // 🔥 Выравниваем по верхнему краю (начало первой строки)
    justifyContent: 'flex-start',
    padding: 20, // Равномерные отступы со всех сторон
    backgroundColor: '#F0F9FF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0F2FE',
  },
  headerTitle: { 
    fontSize: 24, 
    fontWeight: '700', 
    color: '#0C4A6E', 
    marginBottom: 12 
  },
  headerSubtitle: {
    fontSize: 16,
  },

  // ─── Экран «Информация» (карточки возможностей) ─────────────────────────
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: '#FFFFFF', // Чистый белый на бледно-голубом фоне
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0F2FE',
    shadowColor: '#0C4A6E',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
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
    color: '#0C4A6E',
    flex: 1,
  },
  cardText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#334155',
    marginBottom: 8,
  },
  footerText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },

  // ─── Карта маршрута (list/map/[id]) ─────────────────────────────────────
  map: { flex: 1 },
  backButton: {
    padding: 4,
    marginRight: 12,
    marginTop: 2,
  },
  backButtonText: { fontSize: 16, fontWeight: '600', color: '#0284C7' },
  
  // ЕДИНЫЙ СТИЛЬ КНОПКИ (Start)
  startButton: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: '#0284C7',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 100,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  locationPanel: {
    position: 'absolute',
    top: 110,
    left: 20,
    right: 20,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0F2FE',
    shadowColor: '#0C4A6E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    elevation: 3,
    zIndex: 90,
  },
  locationText: { fontSize: 14, fontWeight: '600', color: '#0C4A6E', textAlign: 'center' },
  visitedText: { fontSize: 12, color: '#0284C7', textAlign: 'center', marginTop: 4, fontWeight: '600' },

  // ─── Детали точки маршрута (list/detail/[id]) ───────────────────────────
  root: { flex: 1, backgroundColor: '#F0F9FF' },
  closeButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E0F2FE',
    borderRadius: 18,
  },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 15, color: '#0C4A6E', flex: 1 },
  image: { width: '100%', height: 200, borderRadius: 12, marginBottom: 15, backgroundColor: '#E0F2FE' },
  text: { fontSize: 16, lineHeight: 24, color: '#334155' },
  
  // ЕДИНЫЙ СТИЛЬ КНОПКИ (Listen)
  listenBtn: { 
    backgroundColor: '#0284C7', 
    paddingVertical: 14, 
    paddingHorizontal: 20,
    borderRadius: 12, 
    alignItems: 'center', 
    justifyContent: 'center',
    marginTop: 20 ,
    marginBottom: 20 
  },
  listenBtnActive: { backgroundColor: '#0369A1' }, // Чуть темнее при нажатии/активности
  listenText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  hint: { marginTop: 10, fontSize: 12, color: '#64748B', textAlign: 'center' },

  // ─── Карта тура (tours/t_map/[id]) ──────────────────────────────────────
  mapContainer: {
    width: '100%',
    height: 350,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
    backgroundColor: '#E0F2FE',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    shadowColor: '#0C4A6E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 4,
  },
  webview: { flex: 1 },
  mapLoading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  mapLoadingText: { marginTop: 8, fontSize: 14, color: '#64748B' },
  noMapContainer: {
    width: '100%',
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  noMapText: { marginTop: 8, fontSize: 14, color: '#64748B' },
  backButtonGlobal: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0F2FE',
    shadowColor: '#0C4A6E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    elevation: 5,
  },

  // ─── Компонент RoutesList ───────────────────────────────────────────────
  list: { padding: 16 },

  // ─── Компоненты DetailedItem / TourItem ─────────────────────────────────
  routeName: { fontSize: 18, fontWeight: '700', color: '#0C4A6E', marginBottom: 8 },
  routeDesc: { fontSize: 14, color: '#334155', marginBottom: 8 },
  pointsCount: { fontSize: 12, color: '#0284C7', fontWeight: '600' },

  // ─── Компонент SimpleItem ───────────────────────────────────────────────
  simpleRouteName: { fontSize: 16, fontWeight: '600', color: '#0C4A6E' },

  // ─── Компонент ToursList ────────────────────────────────────────────────
  imagePlaceholder: {
    height: 180,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  imageText: { fontSize: 16, color: '#64748B' },
  tourInfo: { padding: 16 },
  tourName: { fontSize: 18, fontWeight: '700', color: '#0C4A6E', marginBottom: 8 },
  tourDesc: { fontSize: 14, color: '#334155', marginBottom: 12, lineHeight: 20 },
  tourDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  duration: { fontSize: 14, color: '#0284C7', fontWeight: '600' },
  price: { fontSize: 16, fontWeight: '700', color: '#0C4A6E' },
  rating: { fontSize: 14, color: '#0EA5E9', fontWeight: '600' },

  // ─── Компонент BookButton ───────────────────────────────────────────────
  button: {
    flexDirection: 'row',
    backgroundColor: '#0284C7',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 20,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: { marginRight: 8 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },

  // ─── Компонент ProximityToast ───────────────────────────────────────────
  toastContainer: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    flexDirection: 'row',
    backgroundColor: 'rgba(12, 74, 110, 0.95)', // Глубокий темно-синий полупрозрачный
    padding: 12,
    borderRadius: 12,
    shadowColor: '#0C4A6E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 9999,
  },
  toastIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  toastIcon: { fontSize: 24 },
  toastTextContainer: { flex: 1, justifyContent: 'center' },
  toastTitle: {
    color: '#7DD3FC', // Светло-голубой акцент на темном фоне тоста
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  toastMessage: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },

  // ─── Компонент PlayerBar ────────────────────────────────────────────────
  playerWrap: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0F2FE',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  playerTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  playerBadge: { fontSize: 11, color: '#0284C7', fontWeight: '700' },
  playerTitle: { flex: 1, fontSize: 13, color: '#0C4A6E', fontWeight: '500' },
  playerBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerBtnStop: { backgroundColor: '#94A3B8' },
  playerBtnText: { color: '#FFFFFF', fontSize: 15 },
  playerRow: { flexDirection: 'row', alignItems: 'center' },
  playerSlider: { flex: 1, height: 32, marginHorizontal: 6 },
  playerTime: { fontSize: 11, color: '#64748B', minWidth: 46, textAlign: 'center' },

  // ─── Компонент BookingModal ─────────────────────────────────────────────
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(12, 74, 110, 0.4)',
    justifyContent: 'flex-end',
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#0C4A6E' },
  closeIcon: { fontSize: 24, color: '#64748B', padding: 8 },
  modalTourName: { fontSize: 14, color: '#334155', marginBottom: 16 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0C4A6E',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#0C4A6E',
  },
  calendarWrapper: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0F2FE',
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  selectedDateText: {
    fontSize: 13,
    color: '#0284C7',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },
  modalHint: {
    padding: 16,
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  modalHintText: { fontSize: 14, color: '#334155' },
  noSlots: {
    padding: 16,
    backgroundColor: '#FFFBEB', // Мягкий теплый фон для предупреждения (контраст к голубому)
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  noSlotsText: { fontSize: 14, color: '#92400E' },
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
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  timeOptionActive: {
    borderColor: '#0284C7',
    backgroundColor: '#E0F2FE',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  radioOuterActive: { borderColor: '#0284C7' },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0284C7',
  },
  timeText: { fontSize: 15, color: '#334155', fontWeight: '500' },
  timeTextActive: { color: '#0284C7', fontWeight: '600' },
  submitButton: {
    backgroundColor: '#0284C7',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: { backgroundColor: '#94A3B8' },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },


});


export const tabBarConfig = {
  activeTintColor: '#0284C7',   // Насыщенный голубой для активного таба
  inactiveTintColor: '#94A3B8', // Мягкий серо-голубой для неактивных
};