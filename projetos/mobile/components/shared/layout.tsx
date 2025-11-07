// components/Layout.tsx
import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import Footer from './footer';

interface LayoutProps {
  children: React.ReactNode;
  hideFooter?: boolean
}

const Layout = ({ children, hideFooter = false }: LayoutProps) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {children}
      </View>
      {!hideFooter && <Footer />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});

export default Layout;