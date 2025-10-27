import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,

} from 'react-native';

interface HeaderProps {
  title: string;
  onBack?: () => void;
  showBackButton?: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  title, 
  onBack, 
  showBackButton = true 
}) => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.header}>
        {showBackButton && (
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <View style={styles.backArrow} />
          </TouchableOpacity>
        )}
        <Text style={styles.title}>{title}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    // paddingTop: Platform.OS === 'ios' ? 44 : 0,
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  backButton: {
    width: 44,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    left: 16,
  },
  backArrow: {
    width: 10,
    height: 10,
    borderLeftWidth: 1.8,
    borderTopWidth: 1.8,
    borderLeftColor: '#25282D',
    borderTopColor: '#25282D',
    transform: [{ rotate: '-45deg' }],
    marginTop: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: 'normal',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
});

export default Header;