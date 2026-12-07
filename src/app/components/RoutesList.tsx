import { FlatList, StyleSheet } from 'react-native';
import type { AppRoute } from '../../data/routes';
import DetailedItem from './DetailedItem';
import SimpleItem from './SimpleItem';
import TourItem from './TourItem';

interface RoutesListProps {
  routes: AppRoute[];
  isLoading: boolean;
  onRefresh: () => void;
  renderItemType?: 'detailed' | 'simple' | 'tour'; // Теперь параметр опциональный
}

// Словарь компонентов для отображения элементов
const ITEM_COMPONENTS: Record<string, React.ComponentType<{ item: AppRoute }>> = {
  detailed: DetailedItem,
  simple: SimpleItem,
  tour: TourItem
};

export default function RoutesList({ routes, isLoading, onRefresh, renderItemType = 'simple' }: RoutesListProps) {
  const renderItem = ({ item }: { item: AppRoute }) => {
    // Определяем тип компонента для элемента
    // Если у элемента есть свой itemType, используем его, иначе используем глобальный renderItemType
    const itemType = item.itemType || renderItemType;
    const ComponentToRender = ITEM_COMPONENTS[itemType] || SimpleItem;

    return <ComponentToRender item={item} />;
  };

  return (
    <FlatList
      data={routes}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={styles.list}
      refreshing={isLoading}
      onRefresh={onRefresh}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
});
