import React from 'react';
import { View, Image, Pressable } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import HomeScreen from '../screens/HomeScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import SearchScreen from '../screens/SearchScreen';
import SavedScreen from '../screens/SavedScreen';
import CategoryScreen from '../screens/CategoryScreen';
import ArticleScreen from '../screens/ArticleScreen';
import AboutScreen from '../screens/AboutScreen';
import { useTheme, fonts } from '../theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const LogoTitle = () => (
  <Image source={require('../../assets/logo.png')} style={{ width: 132, height: 40 }} resizeMode="contain" />
);

function HeaderActions() {
  const { c, dark, toggle } = useTheme();
  const nav = useNavigation<any>();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8 }}>
      <Pressable onPress={toggle} hitSlop={10} style={{ padding: 4 }}>
        <Ionicons name={dark ? 'sunny' : 'moon'} size={20} color={dark ? '#f5c451' : c.primary} />
      </Pressable>
      <Pressable onPress={() => nav.navigate('About')} hitSlop={10} style={{ padding: 4 }}>
        <Ionicons name="information-circle-outline" size={22} color={c.primary} />
      </Pressable>
    </View>
  );
}

function Tabs() {
  const { c, t } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: c.bg },
        headerTitleAlign: 'center',
        headerTintColor: c.text,
        headerTitleStyle: { color: c.text, fontFamily: fonts.bold, fontSize: 17 },
        headerRight: () => <HeaderActions />,
        sceneContainerStyle: { backgroundColor: c.surface },
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        tabBarStyle: { height: 58, paddingBottom: 6, paddingTop: 6, backgroundColor: c.card, borderTopColor: c.border },
        tabBarLabelStyle: { fontSize: 12, fontFamily: fonts.medium },
        tabBarIcon: ({ color, size }) => {
          const icon =
            route.name === 'Home' ? 'home' :
            route.name === 'Categories' ? 'grid' :
            route.name === 'Saved' ? 'bookmark' : 'search';
          return <Ionicons name={icon as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: t('nav.home'), headerTitle: () => <LogoTitle /> }} />
      <Tab.Screen name="Categories" component={CategoriesScreen} options={{ title: t('nav.categories') }} />
      <Tab.Screen name="Saved" component={SavedScreen} options={{ title: t('nav.saved') }} />
      <Tab.Screen name="Search" component={SearchScreen} options={{ title: t('nav.search') }} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { c, t } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: c.bg },
        headerTintColor: c.primary,
        headerTitleStyle: { color: c.text, fontSize: 17, fontFamily: fonts.bold },
        headerBackTitle: '',
        contentStyle: { backgroundColor: c.bg },
      }}
    >
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen name="Category" component={CategoryScreen} options={({ route }: any) => ({ title: route.params?.title ?? t('nav.category') })} />
      <Stack.Screen name="Article" component={ArticleScreen} options={{ title: '' }} />
      <Stack.Screen name="About" component={AboutScreen} options={{ title: t('nav.about') }} />
    </Stack.Navigator>
  );
}
