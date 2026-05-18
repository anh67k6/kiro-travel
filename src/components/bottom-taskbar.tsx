import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TaskbarKey = 'home' | 'new' | 'user';
type SymbolName = React.ComponentProps<typeof SymbolView>['name'];

type BottomTaskbarProps = {
  activeKey?: TaskbarKey;
  onHomePress?: () => void;
  onUserPress?: () => void;
};

function TaskbarButton({
  active,
  iconName,
  label,
  onPress,
}: {
  active?: boolean;
  iconName: SymbolName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.sideButton, active ? styles.sideButtonActive : null]}>
      <SymbolView
        name={iconName}
        fallback={<View style={[styles.iconDot, active ? styles.iconDotActive : null]} />}
        size={18}
        tintColor={active ? '#496153' : '#8f9b93'}
      />
      <Text style={[styles.sideLabel, active ? styles.sideLabelActive : null]}>{label}</Text>
    </Pressable>
  );
}

export function BottomTaskbar({ activeKey, onHomePress, onUserPress }: BottomTaskbarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.taskbar}>
        <TaskbarButton
          active={activeKey === 'home'}
          iconName={{ ios: 'house.fill', android: 'home', web: 'home' }}
          label="Home"
          onPress={onHomePress ?? (() => router.replace('/home'))}
        />

        <Pressable onPress={() => router.push('/trip/create')} style={styles.newButton}>
          <View style={[styles.plusWrap, activeKey === 'new' ? styles.plusWrapActive : null]}>
            <View style={styles.plusHorizontal} />
            <View style={styles.plusVertical} />
          </View>
          <Text style={[styles.newLabel, activeKey === 'new' ? styles.newLabelActive : null]}>New</Text>
        </Pressable>

        <TaskbarButton
          active={activeKey === 'user'}
          iconName={{ ios: 'person.fill', android: 'person', web: 'person' }}
          label="User"
          onPress={onUserPress ?? (() => router.replace('/account'))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: 'transparent',
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  taskbar: {
    alignItems: 'center',
    backgroundColor: '#fbfaf6',
    borderColor: '#e1e7dc',
    borderRadius: 30,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#7f9f88',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  sideButton: {
    alignItems: 'center',
    borderRadius: 20,
    gap: 6,
    minWidth: 72,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sideButtonActive: {
    backgroundColor: '#eef4ec',
  },
  iconDot: {
    backgroundColor: '#b9c5bc',
    borderRadius: 999,
    height: 8,
    width: 8,
  },
  iconDotActive: {
    backgroundColor: '#6f9b7d',
  },
  sideLabel: {
    color: '#8f9b93',
    fontSize: 12,
    fontWeight: '700',
  },
  sideLabelActive: {
    color: '#496153',
  },
  newButton: {
    alignItems: 'center',
    gap: 6,
    marginTop: -22,
  },
  plusWrap: {
    alignItems: 'center',
    backgroundColor: '#7f9f88',
    borderRadius: 999,
    height: 56,
    justifyContent: 'center',
    width: 56,
    shadowColor: '#6f9b7d',
    shadowOpacity: 0.24,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  plusWrapActive: {
    backgroundColor: '#6f9b7d',
  },
  plusHorizontal: {
    backgroundColor: '#ffffff',
    borderRadius: 999,
    height: 3,
    position: 'absolute',
    width: 20,
  },
  plusVertical: {
    backgroundColor: '#ffffff',
    borderRadius: 999,
    height: 20,
    position: 'absolute',
    width: 3,
  },
  newLabel: {
    color: '#496153',
    fontSize: 12,
    fontWeight: '700',
  },
  newLabelActive: {
    color: '#314037',
  },
});
