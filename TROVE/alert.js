
import { Alert as NativeAlert, Platform } from 'react-native';

export const Alert = {
    alert(title, message = '', buttons = [], options = {}) {

        // Native iOS and Android
        if (Platform.OS !== 'web') {
            NativeAlert.alert(
                title,
                message,
                buttons,
                options
            );

            return;
        }

        // Web browser
        const text = [title, message]
            .filter(Boolean)
            .join('\n\n');

        if (buttons.length > 1) {

            const confirmButton =
                buttons.find(b => b.style === 'destructive') ||
                buttons.find(b => b.style !== 'cancel');

            const cancelButton =
                buttons.find(b => b.style === 'cancel');

            if (window.confirm(text)) {
                confirmButton?.onPress?.();
            } else {
                cancelButton?.onPress?.();
            }

        } else {

            window.alert(text);

            buttons[0]?.onPress?.();
        }
    }
};
