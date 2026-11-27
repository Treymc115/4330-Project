export const Alert = { alert(title, message, buttons) {
        const text = [title, message].filter(Boolean).join('\n');
        if (buttons?.length > 1) {
            if (window.confirm(text))
                buttons.find(b => b.style === 'destructive' || b.style !== 'cancel')?.onPress?.();
        }
        else {
            window.alert(text);
            buttons?.[0]?.onPress?.();
        }
    } };
