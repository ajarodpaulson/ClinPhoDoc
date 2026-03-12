import * as React from 'react';
import { View } from 'react-native';
import { Button, Dialog, Portal, PaperProvider, Text } from 'react-native-paper';

type CameraPermissionDialogProps = {
  onRequestPermission: () => void;
};

const CameraPermissionDialog = ({
  onRequestPermission,
}: CameraPermissionDialogProps) => {
  return (
    <PaperProvider>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Portal>
          <Dialog visible={true} onDismiss={() => {}}>
            <Dialog.Title>Camera access</Dialog.Title>
            <Dialog.Content>
              <Text variant="bodyMedium">
                ClinPhoDoc needs access to your camera so that you can take photos.
              </Text>
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={onRequestPermission}>Continue</Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </View>
    </PaperProvider>
  );
};

export default CameraPermissionDialog;
