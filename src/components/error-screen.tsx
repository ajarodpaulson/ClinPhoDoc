import React from 'react';

import {View, Text, Pressable} from 'react-native';
import { FallbackProps } from 'react-error-boundary';
import { router } from 'expo-router';

export type ErrorScreenProps = Partial<FallbackProps>;

export const ErrorScreen = ({ resetErrorBoundary }: ErrorScreenProps = {}) => {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        padding: 20,
      }}
    >
      <View
        style={{
          backgroundColor: '#ffffff',
          padding: 30,
          borderRadius: 10,
          shadowColor: '#000',
          shadowOffset: {width: 0, height: 2},
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
          elevation: 5,
          alignItems: 'center',
        }}
      >
        <Text style={{fontSize: 24, fontWeight: 'bold', marginBottom: 10}}>
          Oops! An error occurred.
        </Text>
        <Text
          style={{
            fontSize: 16,
            color: '#6c757d',
            marginBottom: 20,
            textAlign: 'center',
          }}
        >
          Something went wrong. Please try again.
        </Text>
        <Pressable
          onPress={() => {
            resetErrorBoundary?.();
            router.replace('/');
          }}
          style={{ padding: 12, backgroundColor: '#007bff', borderRadius: 8 }}
        >
          <Text style={{ color: '#ffffff', fontSize: 18 }}>Go to home page</Text>
        </Pressable>
      </View>
    </View>
  );
};

export const ErrorScreenFallback = (props: FallbackProps) => (
  <ErrorScreen {...props} />
);

export default React.memo(ErrorScreen);
