import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, SafeAreaView } from 'react-native';
import { ArrowLeft, Bell, Shield, CircleHelp, Info, Languages, Download, Moon } from 'lucide-react-native';
import { COLORS } from '../../theme';
import { useTheme } from '../../context/ThemeContext';

const SettingsScreen = ({ navigation }: any) => {
  const { isDark, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState(true);
  const [highQuality, setHighQuality] = useState(false);

  const renderSettingItem = (icon: any, title: string, value?: any, onValueChange?: (val: any) => void) => (
    <View style={styles.settingItem}>
      <View style={styles.settingLeft}>
        {icon}
        <Text style={styles.settingTitle}>{title}</Text>
      </View>
      {onValueChange ? (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: '#3E3E3E', true: COLORS.primary }}
          thumbColor={COLORS.white}
        />
      ) : (
        <Text style={styles.settingValue}>{value}</Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft color={COLORS.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.section}>
          {renderSettingItem(<Moon color={COLORS.textSecondary} size={20} />, 'Dark Mode', isDark, toggleTheme)}
          {renderSettingItem(<Bell color={COLORS.textSecondary} size={20} />, 'Notifications', notifications, setNotifications)}
          {renderSettingItem(<Languages color={COLORS.textSecondary} size={20} />, 'Language', 'English')}
          {renderSettingItem(<Download color={COLORS.textSecondary} size={20} />, 'Audio Quality', highQuality, setHighQuality)}
        </View>

        <Text style={styles.sectionTitle}>Account & Security</Text>
        <View style={styles.section}>
          {renderSettingItem(<Shield color={COLORS.textSecondary} size={20} />, 'Privacy Policy')}
          {renderSettingItem(<Info color={COLORS.textSecondary} size={20} />, 'Terms of Service')}
        </View>

        <Text style={styles.sectionTitle}>Support</Text>
        <View style={styles.section}>
          {renderSettingItem(<CircleHelp color={COLORS.textSecondary} size={20} />, 'Help Center')}
          {renderSettingItem(<Info color={COLORS.textSecondary} size={20} />, 'About')}
        </View>

        <TouchableOpacity style={styles.logoutButton}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 20,
  },
  section: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingTitle: {
    color: COLORS.text,
    fontSize: 16,
    marginLeft: 16,
  },
  settingValue: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  logoutButton: {
    marginTop: 40,
    backgroundColor: '#F8717120',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutText: {
    color: '#F87171',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SettingsScreen;
